import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polygon,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import {
  ATLAS_ADMIN_CENTERS,
  ATLAS_ASSET,
  ATLAS_BASEMAPS,
  ATLAS_COFFEE,
  ATLAS_COFFEE_MARKS,
  ATLAS_FISHERIES,
  ATLAS_FISHERY_PORTS,
  ATLAS_FISHERY_ZONES,
  ATLAS_FRUIT,
  ATLAS_FRUIT_MARKS,
  ATLAS_LAKES,
  ATLAS_MOUNTAINS,
  ATLAS_LEGEND_GROUPS,
  ATLAS_OVERLAYS,
  ATLAS_PLAINS,
  ATLAS_PLATEAUS,
  ATLAS_POPULATION,
  ATLAS_REGIONS,
  ATLAS_RIVERS,
  ATLAS_RUBBER,
  ATLAS_RUBBER_MARKS,
  ATLAS_TRANSPORT,
  AtlasArea,
  AtlasBasemapId,
  AtlasLine,
  AtlasMapMarker,
  AtlasOverlayId,
  AtlasPoint,
  getAtlasDisplayPreset,
  getAtlasMapView,
} from '../data/gdptAtlas';

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const mountainIcon = L.divIcon({
  className: 'atlas-mountain-pin',
  html: '<span style="color:#7c2d12;font-size:15px;line-height:1;text-shadow:0 0 2px #fff,0 0 2px #fff">▲</span>',
  iconSize: [16, 16],
  iconAnchor: [8, 14],
  popupAnchor: [0, -12],
});

function cropSvg(kind: 'coffee' | 'rubber' | 'fruit'): string {
  if (kind === 'coffee') {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8" fill="#fff" stroke="#6b3a1f" stroke-width="1.2"/><path d="M9 13.5V7.2M9 9.2c-1.6-1.2-2.6-2-1.6-3.6M9 9.2c1.6-1.2 2.6-2 1.6-3.6" fill="none" stroke="#6b3a1f" stroke-width="1.3" stroke-linecap="round"/></svg>';
  }
  if (kind === 'rubber') {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8" fill="#fff" stroke="#3f6212" stroke-width="1.2"/><path d="M9 13.5V6.5M6.2 8.2h5.6M7 10.4h4" fill="none" stroke="#3f6212" stroke-width="1.3" stroke-linecap="round"/><path d="M11.2 6.2 13 8" fill="none" stroke="#3f6212" stroke-width="1.1" stroke-linecap="round"/></svg>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8" fill="#fff" stroke="#a16207" stroke-width="1.2"/><circle cx="9" cy="10.2" r="2.6" fill="#facc15" stroke="#a16207" stroke-width="0.8"/><path d="M9 7.4V5.2" fill="none" stroke="#3f6212" stroke-width="1.2" stroke-linecap="round"/></svg>';
}

function cropIcon(kind: 'coffee' | 'rubber' | 'fruit') {
  return L.divIcon({
    className: 'atlas-crop-pin',
    html: cropSvg(kind),
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -8],
  });
}

const coffeeIcon = cropIcon('coffee');
const rubberIcon = cropIcon('rubber');
const fruitIcon = cropIcon('fruit');

const PRINT_CSS = `
.atlas-mountain-pin,.atlas-crop-pin{background:transparent;border:none}
.atlas-print-map .leaflet-container{background:#9ec9e8;font-family:"Times New Roman",Times,serif}
.atlas-print-map .leaflet-tile-pane{filter:saturate(1.28) contrast(1.08)}
.atlas-map-label{background:transparent;border:none;box-shadow:none;color:#111;font-family:"Times New Roman",Times,serif;font-size:11px;font-weight:700;text-shadow:0 0 3px #fff,0 0 3px #fff}
.atlas-map-label::before{display:none}
.atlas-print-map .leaflet-control-scale-line{border:2px solid #111;border-top:none;color:#111;background:rgba(255,255,255,.9);font-family:"Times New Roman",Times,serif;font-size:10px;line-height:1.1}
`;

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

function AreaLayer({ areas, hatchId }: { areas: AtlasArea[]; hatchId: string }) {
  return (
    <>
      {areas.map((item) => (
        <Polygon
          key={item.id}
          positions={item.ring}
          pathOptions={{
            color: item.stroke,
            weight: item.pattern === 'hatch' ? 1.25 : 2,
            fillColor: item.pattern === 'hatch' ? `url(#${hatchId})` : item.fill,
            fillOpacity: item.pattern === 'hatch' ? 0.9 : 0.34,
          }}
        >
          {item.showLabel ? (
            <Tooltip permanent direction="center" className="atlas-map-label" opacity={1}>
              {item.name}
            </Tooltip>
          ) : null}
          <Popup>
            <strong>{item.name}</strong>
            <br />
            {item.detail}
          </Popup>
        </Polygon>
      ))}
    </>
  );
}

function MapScale() {
  const map = useMap();
  useEffect(() => {
    const control = L.control.scale({ imperial: false, metric: true, position: 'bottomleft' });
    control.addTo(map);
    return () => {
      control.remove();
    };
  }, [map]);
  return null;
}

function LineLayer({ lines }: { lines: AtlasLine[] }) {
  return (
    <>
      {lines.map((item) => (
        <Polyline
          key={item.id}
          positions={item.path}
          pathOptions={{
            color: item.color,
            weight: item.weight,
            opacity: 0.9,
            dashArray: item.dashArray,
          }}
        >
          <Popup>
            <strong>{item.name}</strong>
            <br />
            {item.detail}
          </Popup>
        </Polyline>
      ))}
    </>
  );
}

function PointLayer({ points }: { points: AtlasPoint[] }) {
  return (
    <>
      {points.map((item) =>
        item.symbol === 'mountain' ||
        item.symbol === 'coffee' ||
        item.symbol === 'rubber' ||
        item.symbol === 'fruit' ? (
          <Marker
            key={item.id}
            position={[item.lat, item.lng]}
            icon={
              item.symbol === 'coffee'
                ? coffeeIcon
                : item.symbol === 'rubber'
                  ? rubberIcon
                  : item.symbol === 'fruit'
                    ? fruitIcon
                    : mountainIcon
            }
          >
            <Popup>
              <strong>{item.name}</strong>
              <br />
              {item.detail}
            </Popup>
          </Marker>
        ) : (
          <CircleMarker
            key={item.id}
            center={[item.lat, item.lng]}
            radius={item.radius}
            pathOptions={{
              color: item.stroke,
              weight: item.symbol === 'capital' ? 2 : 1.5,
              fillColor: item.fill,
              fillOpacity: 0.95,
            }}
          >
            <Popup>
              <strong>{item.name}</strong>
              <br />
              {item.detail}
            </Popup>
          </CircleMarker>
        )
      )}
    </>
  );
}

function LegendMark({
  id,
  swatch,
  kind,
  active,
}: {
  id: AtlasOverlayId;
  swatch: string;
  kind: 'fill' | 'line' | 'point';
  active: boolean;
}) {
  if (!active) {
    return <span className="inline-block h-3 w-4 border border-neutral-300 bg-neutral-200" />;
  }
  if (id === 'coffee' || id === 'rubber' || id === 'fruit') {
    return (
      <span
        className="inline-flex h-4 w-4"
        dangerouslySetInnerHTML={{ __html: cropSvg(id) }}
      />
    );
  }
  if (id === 'fisheries') {
    return (
      <span
        className="inline-block h-3 w-4 border border-[#0369a1]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, #dbeafe, #dbeafe 2px, #0369a1 2px, #0369a1 3.5px)',
        }}
      />
    );
  }
  if (id === 'mountains') {
    return <span className="inline-block w-4 text-center text-[12px] leading-none text-[#7c2d12]">▲</span>;
  }
  if (kind === 'line') {
    return <span className="inline-block h-0.5 w-4" style={{ backgroundColor: swatch }} />;
  }
  if (kind === 'point') {
    return (
      <span
        className="inline-block h-2.5 w-2.5 rounded-full border border-black"
        style={{ backgroundColor: swatch }}
      />
    );
  }
  return (
    <span className="inline-block h-3 w-4 border border-black/60" style={{ backgroundColor: swatch }} />
  );
}

/**
 * Trang Atlat dưới câu hỏi Địa lí.
 * Giữ 2 nền (hành chính / địa hình) và 13 lớp phủ, trình bày kiểu trang in.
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
  const preset = useMemo(() => getAtlasDisplayPreset(chapter), [chapter]);
  const [basemap, setBasemap] = useState<AtlasBasemapId>(preset.basemap);
  const [enabled, setEnabled] = useState<Set<AtlasOverlayId>>(
    () => new Set(preset.overlays)
  );

  useEffect(() => {
    setBasemap(preset.basemap);
    setEnabled(new Set(preset.overlays));
  }, [preset]);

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

  const toggle = (id: AtlasOverlayId) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const on = (id: AtlasOverlayId) => enabled.has(id);
  const hatchId = `atlas-fishery-hatch-${useId().replace(/:/g, '')}`;
  const mapHeight = size === 'comfortable' ? 'h-[28rem]' : 'h-96';

  return (
    <figure
      className={`overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/40 ${className}`}
    >
      <style>{PRINT_CSS}</style>
      <div className="bg-[#e7e1d4] p-2">
        <div className="border-[3px] border-black bg-[#9ec9e8] p-[3px]">
          <div className="border border-black bg-[#f7f3e8]">
      <div className="flex items-end justify-between gap-2 border-b-2 border-black px-3 py-1.5">
        <div className="min-w-0 flex-1 text-center">
          <div
            className="text-[13px] font-bold uppercase tracking-[0.12em] text-black"
            style={{ fontFamily: '"Times New Roman", Times, serif' }}
          >
            {ATLAS_ASSET.fullName}
          </div>
          <p
            className="mt-0.5 text-[11px] text-neutral-800"
            style={{ fontFamily: '"Times New Roman", Times, serif' }}
          >
            {view.label}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          {ATLAS_BASEMAPS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={basemap === item.id}
              onClick={() => setBasemap(item.id)}
              className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold ${
                basemap === item.id
                  ? 'border-black bg-black text-white'
                  : 'border-black/40 bg-white text-black'
              }`}
              style={{ fontFamily: '"Times New Roman", Times, serif' }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`atlas-print-map relative w-full ${mapHeight} bg-[#9ec9e8]`}>
        <svg width="0" height="0" className="absolute">
          <defs>
            <pattern
              id={hatchId}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="8" height="8" fill="#dbeafe" />
              <line x1="0" y1="0" x2="0" y2="8" stroke="#0369a1" strokeWidth="2.4" />
            </pattern>
          </defs>
        </svg>
        <MapContainer
          center={view.center}
          zoom={view.zoom}
          className="h-full w-full"
          scrollWheelZoom
          zoomControl={false}
          attributionControl
        >
          {basemap === 'terrain' ? (
            <TileLayer
              attribution='Bản đồ © OpenStreetMap, SRTM | Kiểu bản đồ © OpenTopoMap (CC-BY-SA)'
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              subdomains={['a', 'b', 'c']}
              maxZoom={16}
            />
          ) : (
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          )}
          <MapViewSync center={view.center} zoom={view.zoom} />
          <MapScale />
          <MapToolbar resetCenter={view.center} resetZoom={view.zoom} />

          {on('regions') && <AreaLayer areas={ATLAS_REGIONS} hatchId={hatchId} />}
          {on('plains') && <AreaLayer areas={ATLAS_PLAINS} hatchId={hatchId} />}
          {on('plateaus') && <AreaLayer areas={ATLAS_PLATEAUS} hatchId={hatchId} />}
          {on('coffee') && <AreaLayer areas={ATLAS_COFFEE} hatchId={hatchId} />}
          {on('rubber') && <AreaLayer areas={ATLAS_RUBBER} hatchId={hatchId} />}
          {on('fruit') && <AreaLayer areas={ATLAS_FRUIT} hatchId={hatchId} />}
          {on('fisheries') && <AreaLayer areas={ATLAS_FISHERY_ZONES} hatchId={hatchId} />}
          {on('fisheries') && <LineLayer lines={ATLAS_FISHERIES} />}
          {on('rivers') && <LineLayer lines={ATLAS_RIVERS} />}
          {on('transport') && <LineLayer lines={ATLAS_TRANSPORT} />}
          {on('coffee') && <PointLayer points={ATLAS_COFFEE_MARKS} />}
          {on('rubber') && <PointLayer points={ATLAS_RUBBER_MARKS} />}
          {on('fruit') && <PointLayer points={ATLAS_FRUIT_MARKS} />}
          {on('lakes') && <PointLayer points={ATLAS_LAKES} />}
          {on('fisheries') && <PointLayer points={ATLAS_FISHERY_PORTS} />}
          {on('population') && <PointLayer points={ATLAS_POPULATION} />}
          {on('adminCenters') && <PointLayer points={ATLAS_ADMIN_CENTERS} />}
          {on('mountains') && <PointLayer points={ATLAS_MOUNTAINS} />}

          {validMarkers.map((marker, idx) => (
            <Marker
              key={`${marker.lat},${marker.lng},${idx}`}
              position={[marker.lat, marker.lng]}
            >
              <Popup>{marker.label || 'Điểm gắn với câu hỏi'}</Popup>
            </Marker>
          ))}
        </MapContainer>
        <div className="pointer-events-none absolute bottom-7 right-2 z-[1000] flex flex-col items-center text-black">
          <svg width="22" height="30" viewBox="0 0 22 30" aria-hidden="true">
            <polygon points="11,1 19,16 11,13 3,16" fill="#111" />
            <polygon points="11,29 19,16 11,19 3,16" fill="#fff" stroke="#111" strokeWidth="1" />
          </svg>
          <span
            className="text-[11px] font-bold leading-none"
            style={{ fontFamily: '"Times New Roman", Times, serif' }}
          >
            B
          </span>
        </div>
      </div>

      <div
        className="border-t-2 border-black px-3 py-2"
        style={{ fontFamily: '"Times New Roman", Times, serif' }}
      >
        <div className="mb-1 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-black">
          Chú giải
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ATLAS_LEGEND_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="border-b border-black/50 text-[10px] font-bold uppercase tracking-wide text-black">
                {group.title}
              </div>
              <div className="mt-1 flex flex-col gap-0.5">
                {group.ids.map((id) => {
                  const layer = ATLAS_OVERLAYS.find((item) => item.id === id);
                  if (!layer) return null;
                  const active = on(layer.id);
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      title={layer.hint}
                      aria-pressed={active}
                      onClick={() => toggle(layer.id)}
                      className={`flex items-center gap-1.5 text-left text-[11px] ${
                        active ? 'text-black' : 'text-neutral-400'
                      }`}
                    >
                      <LegendMark id={layer.id} swatch={layer.swatch} kind={layer.kind} active={active} />
                      {layer.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
          </div>
        </div>
      </div>

      <figcaption className="px-3 py-2 text-[11px] text-emerald-900/80">
        Trang Atlat Địa lí Việt Nam: viền in, hướng Bắc, tỉ lệ mét, nhãn vùng và chú giải theo chủ đề.
        Nền hành chính là OpenStreetMap, nền địa hình là OpenTopoMap. Phóng to để thấy ranh giới tỉnh.
      </figcaption>
    </figure>
  );
};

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
