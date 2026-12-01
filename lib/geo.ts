export interface Beacon {
  lat: number;
  lng: number;
  accuracy: number | null;
  at: string;
}

/** Approximate polygon area in m² using a local equirectangular projection (fine for plot-sized areas). */
export function polygonAreaSqm(points: Array<{ lat: number; lng: number }>): number {
  if (points.length < 3) return 0;
  const lat0 = points.reduce((s, p) => s + p.lat, 0) / points.length;
  const mPerDegLat = 111_320;
  const mPerDegLng = 111_320 * Math.cos((lat0 * Math.PI) / 180);
  const xy = points.map((p) => ({
    x: p.lng * mPerDegLng,
    y: p.lat * mPerDegLat,
  }));
  let sum = 0;
  for (let i = 0; i < xy.length; i++) {
    const a = xy[i];
    const b = xy[(i + 1) % xy.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

/** GeoJSON Polygon (closed ring, [lng, lat]) ready to paste into the web admin / Supabase. */
export function toGeoJsonPolygon(points: Array<{ lat: number; lng: number }>) {
  const ring = points.map((p) => [p.lng, p.lat]);
  if (ring.length > 0) ring.push(ring[0]);
  return { type: "Polygon", coordinates: [ring] };
}
