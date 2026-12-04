"use client";

import dynamic from "next/dynamic";

const MapViewLoader = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-white/40" />,
});

export default MapViewLoader;
