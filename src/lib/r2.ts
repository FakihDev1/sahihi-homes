import "server-only";
import { AwsClient } from "aws4fetch";
import { env, isR2Configured } from "@/lib/env";

/**
 * Lightweight Cloudflare R2 uploader powered by `aws4fetch` (Web Crypto).
 * Runs natively on both Node.js and Cloudflare Workers with zero AWS SDK bloat.
 */
export async function uploadPublicMediaToR2(params: {
  key: string;
  body: ArrayBuffer | Uint8Array;
  contentType: string;
}): Promise<{ ok: true; publicUrl: string; key: string } | { ok: false; error: string }> {
  if (!isR2Configured()) {
    return { ok: false, error: "Cloudflare R2 is not configured." };
  }

  const client = new AwsClient({
    accessKeyId: env.r2AccessKeyId,
    secretAccessKey: env.r2SecretAccessKey,
    region: "auto",
    service: "s3",
  });

  const cleanKey = params.key.replace(/^\/+/, "");
  const endpoint = `https://${env.r2AccountId}.r2.cloudflarestorage.com/${env.r2BucketName}/${cleanKey}`;

  try {
    const response = await client.fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": params.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
      body: params.body instanceof Uint8Array ? new Uint8Array(params.body) : params.body,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      return {
        ok: false,
        error: `R2 upload failed (${response.status}): ${detail.slice(0, 160)}`,
      };
    }

    return {
      ok: true,
      key: cleanKey,
      publicUrl: `${env.r2PublicUrl}/${cleanKey}`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "R2 upload failed",
    };
  }
}
