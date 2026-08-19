"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { GeoPoint } from "@/types";

export function LocationMap({
  point,
  label,
}: {
  point: GeoPoint;
  label: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const mapRef: { current: import("leaflet").Map | undefined } = { current: undefined };

    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current) return;

      const icon = L.divIcon({
        className: "",
        html: '<span class="block h-4 w-4 rounded-full border-2 border-white bg-[var(--primary)] shadow-md"></span>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const map = L.map(containerRef.current, {
        center: [point.lat, point.lng],
        zoom: 14,
        scrollWheelZoom: false,
        attributionControl: true,
      });
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; colaboradores de OpenStreetMap",
      }).addTo(map);

      L.marker([point.lat, point.lng], { icon, alt: label }).addTo(map);
    });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
    };
  }, [point.lat, point.lng, label]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Mapa de ubicación aproximada de ${label}`}
      className="h-64 w-full overflow-hidden rounded-2xl border border-outline-variant"
    />
  );
}
