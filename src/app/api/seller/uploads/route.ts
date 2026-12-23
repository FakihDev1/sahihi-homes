import { NextResponse } from "next/server";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { isR2Configured, isSupabaseConfigured } from "@/lib/env";
import { uploadPublicMediaToR2 } from "@/lib/r2";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DocumentType } from "@/lib/types";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_PHOTO_BYTES = 15 * 1024 * 1024; // 15 MB (safe within Workers 128 MB RAM)
const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024; // 20 MB (matches storage.buckets limit)

const PHOTO_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const DOC_MIME_TO_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const ALLOWED_DOC_TYPES = new Set<DocumentType>([
  "title_deed",
  "sheha_letter",
  "survey_plan",
  "right_of_occupancy",
  "sale_agreement",
  "zipa_approval",
  "building_permit",
  "zoning_certificate",
  "tax_clearance",
  "other",
]);

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["seller", "broker", "admin"])) {
    return NextResponse.json(
      { ok: false, error: "Seller or Admin authentication required." },
      { status: 403 }
    );
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { ok: false, error: "Expected multipart/form-data." },
      { status: 400 }
    );
  }

  const listingId = String(formData.get("listingId") ?? "").trim();
  const kind = String(formData.get("kind") ?? "photo").trim();
  const isCover = formData.get("isCover") === "1";
  const file = formData.get("file");

  if (!listingId || !(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { ok: false, error: "Missing listingId or file." },
      { status: 400 }
    );
  }

  const isPhoto = kind === "photo";
  const maxBytes = isPhoto ? MAX_PHOTO_BYTES : MAX_DOCUMENT_BYTES;
  if (file.size > maxBytes) {
    return NextResponse.json(
      {
        ok: false,
        error: `File too large. Maximum allowed size is ${Math.round(
          maxBytes / (1024 * 1024)
        )} MB.`,
      },
      { status: 413 }
    );
  }

  const mimeMap = isPhoto ? PHOTO_MIME_TO_EXT : DOC_MIME_TO_EXT;
  const contentType = file.type.toLowerCase();
  const safeExt = mimeMap[contentType];
  if (!safeExt) {
    return NextResponse.json(
      {
        ok: false,
        error: `Unsupported file type "${file.type || "unknown"}". Allowed: ${Object.keys(
          mimeMap
        ).join(", ")}.`,
      },
      { status: 415 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      simulated: true,
      fileName: file.name,
    });
  }

  // Strict UUID validation prevents path traversal in R2 and Supabase Storage keys
  if (!UUID_RE.test(listingId)) {
    return NextResponse.json(
      { ok: false, error: "Invalid listingId format." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase client unavailable." },
      { status: 503 }
    );
  }

  // Verify the authenticated user can manage this listing BEFORE uploading to R2/Storage
  const { data: canManage, error: permErr } = await supabase.rpc(
    "can_manage_listing",
    { lid: listingId }
  );
  if (permErr || canManage !== true) {
    return NextResponse.json(
      { ok: false, error: "You do not have permission to upload to this listing." },
      { status: 403 }
    );
  }

  const storagePath = `${listingId}/${crypto.randomUUID()}.${safeExt}`;
  const arrayBuffer = await file.arrayBuffer();

  if (isPhoto) {
    let savedPath = storagePath;
    let storageProvider: "cloudflare-r2" | "supabase-storage" =
      "supabase-storage";

    if (isR2Configured()) {
      const r2Result = await uploadPublicMediaToR2({
        key: `listings/${storagePath}`,
        body: arrayBuffer,
        contentType,
      });
      if (!r2Result.ok) {
        return NextResponse.json(
          { ok: false, error: r2Result.error },
          { status: 502 }
        );
      }
      savedPath = r2Result.publicUrl;
      storageProvider = "cloudflare-r2";
    } else {
      const { error: uploadErr } = await supabase.storage
        .from("listing-media")
        .upload(storagePath, new Uint8Array(arrayBuffer), {
          contentType,
          upsert: false,
        });

      if (uploadErr) {
        return NextResponse.json(
          { ok: false, error: uploadErr.message },
          { status: 400 }
        );
      }
    }

    const { error: dbErr } = await supabase.from("listing_media").insert({
      listing_id: listingId,
      kind: "photo",
      storage_path: savedPath,
      mime_type: contentType,
      bytes: file.size,
      alt_text: file.name.slice(0, 200),
      is_cover: isCover,
      processing_status: "ready",
    });

    if (dbErr) {
      return NextResponse.json(
        { ok: false, error: dbErr.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      provider: storageProvider,
      bucket: storageProvider === "cloudflare-r2" ? "r2" : "listing-media",
      storagePath: savedPath,
    });
  }

  const docType: DocumentType = ALLOWED_DOC_TYPES.has(kind as DocumentType)
    ? (kind as DocumentType)
    : "other";

  const { error: uploadErr } = await supabase.storage
    .from("listing-documents")
    .upload(storagePath, new Uint8Array(arrayBuffer), {
      contentType,
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json(
      { ok: false, error: uploadErr.message },
      { status: 400 }
    );
  }

  const { error: dbErr } = await supabase.from("listing_documents").insert({
    listing_id: listingId,
    doc_type: docType,
    storage_path: storagePath,
    file_name: file.name.slice(0, 200),
    mime_type: contentType,
    bytes: file.size,
  });

  if (dbErr) {
    return NextResponse.json(
      { ok: false, error: dbErr.message },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    bucket: "listing-documents",
    storagePath,
  });
}
