import React, { useEffect, useMemo } from 'react';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import {
  ATLAS_ASSET,
  AtlasMapMarker,
  getAtlasMapView,
} from '../data/gdptAtlas';

// Sửa đường dẫn icon mặc định (Vite không resolve sẵn asset của Leaflet).
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface AtlasFigureProps {
  subject?: string;
  grade?: string;
  chapter?: string;
  markers?: AtlasMapMarker[];
  size?: 'compact' | 'comfortable';
  className?: string;
}

function MapViewSync({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

function MapToolbar({
  resetCenter,
  resetZoom,
}: {
  resetCenter: [number, number];
  resetZoom: number;
}) {
  const map = useMap();
  return (
    <div className="absolute right-2 top-2 z-[1000] flex flex-col gap-1">
      <button
        type="button"
        title="Phóng to"
        onClick={() => map.zoomIn()}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"
      >
        <span className="material-symbols-outlined text-[18px]">add</span>
      </button>
      <button
        type="button"
        title="Thu nhỏ"
        onClick={() => map.zoomOut()}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"
      >
        <span className="material-symbols-outlined text-[18px]">remove</span>
      </button>
      <button
        type="button"
        title="Về góc nhìn chương"
        onClick={() => map.setView(resetCenter, resetZoom, { animate: true })}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"
      >
        <span className="material-symbols-outlined text-[18px]">restart_alt</span>
      </button>
    </div>
  );
}

/**
 * Bản đồ tương tác (pan / wheel zoom / nút zoom+reset) dưới câu hỏi cần Atlat.
 * Tile: OpenStreetMap — không cần API key.
 */
export const AtlasFigure: React.FC<AtlasFigureProps> = ({
  grade,
  chapter,
  markers = [],
  size = 'compact',
  className = '',
}) => {
  const view = useMemo(
    () => getAtlasMapView({ grade, chapter }),
    [grade, chapter]
  );

  const validMarkers = useMemo(
    () =>
      markers.filter(
        (m) =>
          Number.isFinite(m.lat) &&
          Number.isFinite(m.lng) &&
          Math.abs(m.lat) <= 90 &&
          Math.abs(m.lng) <= 180
      ),
    [markers]
  );

  const mapHeight = size === 'comfortable' ? 'h-[28rem]' : 'h-96';

  return (
    <figure
      className={`overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/40 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-emerald-100 px-3 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
            <span className="material-symbols-outlined text-[16px] text-emerald-700">
              map
            </span>
            <span className="truncate">{ATLAS_ASSET.fullName}</span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-emerald-800/80">
            {view.label} · kéo để pan · lăn chuột để zoom
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-200">
          OSM
        </span>
      </div>

      <div className={`relative w-full ${mapHeight} bg-slate-100`}>
        <MapContainer
          center={view.center}
          zoom={view.zoom}
          className="h-full w-full"
          scrollWheelZoom
          zoomControl={false}
          attributionControl
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapViewSync center={view.center} zoom={view.zoom} />
          <MapToolbar resetCenter={view.center} resetZoom={view.zoom} />
          {validMarkers.map((marker, idx) => (
            <Marker key={`${marker.lat},${marker.lng},${idx}`} position={[marker.lat, marker.lng]}>
              {marker.label ? <Popup>{marker.label}</Popup> : null}
            </Marker>
          ))}
        </MapContainer>
      </div>

      <figcaption className="px-3 py-2 text-[11px] text-emerald-900/80">
        Bản đồ nền OpenStreetMap phục vụ định hướng không gian khi làm câu hỏi Atlat.
        Không thay thế trang Atlat giấy chính thức.
      </figcaption>
    </figure>
  );
};

/** Icon nhỏ cạnh tên chương trong danh sách chọn chương. */
export const AtlasChapterBadge: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <span
    title={`${ATLAS_ASSET.fullName} — chương có dùng Atlat`}
    className={`inline-flex items-center gap-0.5 rounded-md border border-emerald-200 bg-emerald-50 px-1 py-0.5 text-[10px] font-bold text-emerald-800 ${className}`}
  >
    <span className="material-symbols-outlined text-[12px] leading-none">map</span>
    <span>Atlat</span>
  </span>
);
