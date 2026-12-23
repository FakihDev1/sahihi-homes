"use client";

import dynamic from "next/dynamic";
import type { PropertyMapProps } from "./property-map-client";

const PropertyMapDynamic = dynamic(() => import("./property-map-client"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[440px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-xs font-medium text-slate-500">
      Loading interactive PostGIS parcel map…
    </div>
  ),
});

export function PropertyMap(props: PropertyMapProps) {
  return <PropertyMapDynamic {...props} />;
}
