import { useState } from "react";
import { BuildingIcon, MyLocationIcon, UserIcon } from "../../components/ui/Icons";
import type { LatLng } from "../../types";

function latLngToWorldPixel(lat: number, lng: number, zoom: number) {
  const scale = 256 * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

export const RouteMap = ({
  userLocation,
  workplaceLocation,
  routePoints,
  companyName,
}: {
  userLocation: LatLng;
  workplaceLocation: LatLng;
  routePoints: LatLng[];
  companyName: string;
}) => {
  const [zoom, setZoom] = useState(13);

  const centerLat = (userLocation.lat + workplaceLocation.lat) / 2;
  const centerLng = (userLocation.lng + workplaceLocation.lng) / 2;

  const width = 720;
  const height = 280;

  const centerWorld = latLngToWorldPixel(centerLat, centerLng, zoom);
  const topLeftWorldX = centerWorld.x - width / 2;
  const topLeftWorldY = centerWorld.y - height / 2;

  const toScreen = (pt: LatLng) => {
    const wp = latLngToWorldPixel(pt.lat, pt.lng, zoom);
    return {
      x: wp.x - topLeftWorldX,
      y: wp.y - topLeftWorldY,
    };
  };

  const startTileX = Math.floor(topLeftWorldX / 256);
  const endTileX = Math.floor((topLeftWorldX + width) / 256);
  const startTileY = Math.floor(topLeftWorldY / 256);
  const endTileY = Math.floor((topLeftWorldY + height) / 256);
  const maxTile = Math.pow(2, zoom);

  const tiles: Array<{ key: string; url: string; left: number; top: number }> = [];
  for (let tx = startTileX; tx <= endTileX; tx++) {
    for (let ty = startTileY; ty <= endTileY; ty++) {
      if (ty < 0 || ty >= maxTile) continue;
      const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
      tiles.push({
        key: `${zoom}-${tx}-${ty}`,
        url: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
        left: tx * 256 - topLeftWorldX,
        top: ty * 256 - topLeftWorldY,
      });
    }
  }

  const userScreen = toScreen(userLocation);
  const workplaceScreen = toScreen(workplaceLocation);
  const polylineAttr = (routePoints.length >= 2 ? routePoints : [userLocation, workplaceLocation])
    .map((pt) => {
      const s = toScreen(pt);
      return `${s.x.toFixed(1)},${s.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="relative w-full h-64 rounded-xl overflow-hidden border border-line bg-brand-sky select-none">
      {/* Camada de Tiles OpenStreetMap */}
      <div className="absolute inset-0">
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.url}
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              left: `${t.left}px`,
              top: `${t.top}px`,
              width: "256px",
              height: "256px",
              maxWidth: "none",
            }}
          />
        ))}
      </div>

      {/* Camada SVG da Rota OSRM */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <polyline
          fill="none"
          stroke="#ffffff"
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polylineAttr}
        />
        <polyline
          fill="none"
          stroke="#0d47a1"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polylineAttr}
        />
      </svg>

      {/* Marcador: Você */}
      <div
        style={{
          left: `${(userScreen.x / width) * 100}%`,
          top: `${(userScreen.y / height) * 100}%`,
        }}
        className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center pointer-events-none"
      >
        <span className="px-2 py-0.5 rounded bg-brand-blue text-white text-[10px] font-bold shadow">
          Você
        </span>
        <span className="mt-0.5 w-7 h-7 rounded-full bg-brand-blue border-2 border-white text-white flex items-center justify-center shadow">
          <UserIcon className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Marcador: Empresa */}
      <div
        style={{
          left: `${(workplaceScreen.x / width) * 100}%`,
          top: `${(workplaceScreen.y / height) * 100}%`,
        }}
        className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center pointer-events-none"
      >
        <span className="px-2 py-0.5 rounded bg-brand-teal text-white text-[10px] font-bold shadow max-w-32 truncate">
          {companyName}
        </span>
        <span className="mt-0.5 w-7 h-7 rounded-md bg-brand-teal border-2 border-white text-white flex items-center justify-center shadow">
          <BuildingIcon className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Controles de Zoom + Centralizar */}
      <div className="absolute right-3 top-3 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(16, z + 1))}
          aria-label="Aumentar zoom"
          className="w-8 h-8 rounded-lg bg-white/95 border border-line text-ink font-bold shadow-xs hover:bg-white cursor-pointer"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(10, z - 1))}
          aria-label="Diminuir zoom"
          className="w-8 h-8 rounded-lg bg-white/95 border border-line text-ink font-bold shadow-xs hover:bg-white cursor-pointer"
        >
          −
        </button>
        <button
          type="button"
          onClick={() => setZoom(13)}
          title="Centralizar rota"
          aria-label="Centralizar rota"
          className="w-8 h-8 rounded-lg bg-white/95 border border-line text-brand-blue flex items-center justify-center shadow-xs hover:bg-white cursor-pointer"
        >
          <MyLocationIcon className="w-4 h-4" />
        </button>
      </div>

      <span className="absolute bottom-1.5 right-2 bg-white/85 px-2 py-0.5 rounded text-[10px] text-muted">
        © OpenStreetMap • OSRM
      </span>
    </div>
  );
};
