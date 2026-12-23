"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { GeoJSONPolygon, ListingSummary } from "@/lib/types";
import { formatDualPrice } from "@/lib/format";

export interface PropertyMapProps {
  listings: ListingSummary[];
  center?: [number, number];
  zoom?: number;
  heightClassName?: string;
  selectedPosition?: { lat: number; lng: number } | null;
  onSelectPosition?: (pos: { lat: number; lng: number }) => void;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractPolygonLatLngs(
  boundary: GeoJSONPolygon
): Array<Array<[number, number]>> {
  if (boundary.type === "Polygon") {
    const coords = boundary.coordinates as number[][][];
    return coords.map((ring) =>
      ring.map(([lng, lat]) => [lat, lng] as [number, number])
    );
  }
  const multi = boundary.coordinates as number[][][][];
  return multi.flatMap((poly) =>
    poly.map((ring) =>
      ring.map(([lng, lat]) => [lat, lng] as [number, number])
    )
  );
}

export default function PropertyMapClient({
  listings,
  center = [-6.18, 39.36],
  zoom = 10,
  heightClassName = "h-[440px]",
  selectedPosition,
  onSelectPosition,
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> • PostGIS Parcel Layer',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    if (onSelectPosition) {
      map.on("click", (e: L.LeafletMouseEvent) => {
        onSelectPosition({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        });
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const bounds: Array<[number, number]> = [];

    for (const item of listings) {
      if (!Number.isFinite(item.lat) || !Number.isFinite(item.lng)) continue;
      bounds.push([item.lat, item.lng]);

      const badgeColor = item.is_verified ? "#0F294E" : "#334155";
      const ringColor = item.is_verified ? "#C49A45" : "#94a3b8";
      const priceLabel = formatDualPrice(
        item.price_amount,
        item.price_currency,
        "USD"
      ).primary;

      const safePrice = escapeHtml(priceLabel);
      const safeRef = escapeHtml(item.reference_code);
      const safeTitle = escapeHtml(item.title);
      const safeArea = escapeHtml(item.area_name);
      const safeLocation = escapeHtml(item.location_name);
      const safeSlug = encodeURIComponent(item.slug);

      const icon = L.divIcon({
        className: "sahihi-map-pin",
        html: `<div style="
          display:inline-flex;align-items:center;gap:4px;
          background:${badgeColor};color:#fff;
          border:2px solid ${ringColor};
          border-radius:9999px;padding:3px 9px;
          font-size:11px;font-weight:700;white-space:nowrap;
          box-shadow:0 4px 12px rgba(0,0,0,0.22);
        ">
          <span>${item.is_verified ? "✓" : "•"}</span>
          <span>${safePrice}</span>
        </div>`,
        iconSize: [84, 28],
        iconAnchor: [42, 14],
      });

      const marker = L.marker([item.lat, item.lng], { icon });
      marker.bindPopup(`
        <div style="min-width:210px;font-family:system-ui,sans-serif;">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:${item.is_verified ? "#B68B36" : "#64748b"
        };">
            ${item.is_verified ? "✓ Direct Verified Parcel" : "Owner Listing"} • ${safeRef}
          </div>
          <div style="font-weight:700;font-size:13px;margin:4px 0;color:#0F294E;">
            ${safeTitle}
          </div>
          <div style="font-size:12px;color:#334155;margin-bottom:6px;">
            ${safeArea}, ${safeLocation}
          </div>
          <a href="/properties/${safeSlug}" style="
            display:inline-block;background:#0F294E;color:#fff;
            text-decoration:none;padding:5px 10px;border-radius:6px;
            font-size:11px;font-weight:600;
          ">Inspect Parcel &amp; Deeds →</a>
        </div>
      `);
      marker.addTo(group);

      // Render PostGIS parcel boundary polygon if available
      if (item.boundary) {
        const rings = extractPolygonLatLngs(item.boundary);
        for (const ring of rings) {
          L.polygon(ring, {
            color: item.is_verified ? "#C49A45" : "#64748b",
            weight: 2.5,
            fillColor: item.is_verified ? "#C49A45" : "#94a3b8",
            fillOpacity: 0.25,
          }).addTo(group);
        }
      }
    }

    if (selectedPosition) {
      bounds.push([selectedPosition.lat, selectedPosition.lng]);
      const pinIcon = L.divIcon({
        className: "sahihi-selected-pin",
        html: `<div style="
          width:22px;height:22px;border-radius:9999px;
          background:#d97706;border:3px solid #fff;
          box-shadow:0 3px 10px rgba(0,0,0,0.35);
        "></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker([selectedPosition.lat, selectedPosition.lng], {
        icon: pinIcon,
      })
        .bindPopup(
          `<strong>Selected Plot Coordinates</strong><br/>Lat: ${selectedPosition.lat}, Lng: ${selectedPosition.lng}`
        )
        .addTo(group);
    }

    if (listings.length === 1 && listings[0]) {
      map.setView([listings[0].lat, listings[0].lng], 16);
    } else if (selectedPosition && listings.length === 0) {
      map.setView([selectedPosition.lat, selectedPosition.lng], 14);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    }
  }, [listings, selectedPosition]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClassName}`}
    >
      <div ref={containerRef} className="h-full w-full z-0" />
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-2 rounded-lg bg-white/95 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-xs">
        <span className="inline-flex items-center gap-1">
          <span className="size-2.5 rounded-full bg-emerald-700" />
          Direct Verified (Survey Polygon)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2.5 rounded-full bg-slate-600" />
          Partner Marketplace
        </span>
      </div>
    </div>
  );
}
