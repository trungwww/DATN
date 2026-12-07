import React, { useState } from 'react';
import { AdminGuestDailyPoint } from '../types';

interface AdminGuestChartProps {
  data: AdminGuestDailyPoint[];
}

export const AdminGuestChart: React.FC<AdminGuestChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
        Chưa có dữ liệu truy cập của Guest theo ngày.
      </div>
    );
  }

  const width = 760;
  const height = 240;
  const padLeft = 40;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxValue = Math.max(
    4,
    ...data.map((d) => Math.max(d.activeGuests, d.newGuests))
  );
  const yTicks = 4;

  const getX = (idx: number) =>
    data.length <= 1 ? padLeft + innerW / 2 : padLeft + (idx / (data.length - 1)) * innerW;
  const getY = (val: number) => padTop + innerH - (val / maxValue) * innerH;

  const activePoints = data.map((d, i) => `${getX(i)},${getY(d.activeGuests)}`).join(' ');
  const newPoints = data.map((d, i) => `${getX(i)},${getY(d.newGuests)}`).join(' ');
  const activeArea = `${padLeft},${padTop + innerH} ${activePoints} ${getX(data.length - 1)},${padTop + innerH}`;

  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Lượng truy cập Guest theo ngày (14 ngày gần nhất)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi số phiên Guest hoạt động và Guest truy cập mới mỗi ngày
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-indigo-700">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
            Guest hoạt động
          </span>
          <span className="flex items-center gap-1.5 text-emerald-700">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Guest mới
          </span>
        </div>
      </div>

      {hovered && (
        <div className="inline-flex flex-wrap items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-slate-700">
          <span>Ngày {hovered.date}:</span>
          <span className="text-indigo-700">{hovered.activeGuests} Guest hoạt động</span>
          <span className="text-emerald-700">{hovered.newGuests} Guest mới</span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-60 w-full min-w-[540px]"
          role="img"
          aria-label="Biểu đồ đường lượng truy cập của Guest theo ngày"
        >
          <defs>
            <linearGradient id="guestActiveGrad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {Array.from({ length: yTicks + 1 }).map((_, idx) => {
            const val = Math.round((maxValue / yTicks) * idx);
            const y = getY(val);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#64748b"
                >
                  {val}
                </text>
              </g>
            );
          })}

          <polygon points={activeArea} fill="url(#guestActiveGrad)" />

          <polyline
            fill="none"
            stroke="#4f46e5"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={activePoints}
          />

          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
            strokeDasharray="4 3"
            points={newPoints}
          />

          {data.map((point, idx) => {
            const x = getX(idx);
            const yActive = getY(point.activeGuests);
            const yNew = getY(point.newGuests);
            const isHovered = hoveredIdx === idx;
            return (
              <g
                key={point.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x - 14}
                  y={padTop}
                  width={28}
                  height={innerH + padBottom}
                  fill="transparent"
                />
                {isHovered && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + innerH}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={x}
                  cy={yActive}
                  r={isHovered ? 5 : 3.5}
                  fill="#4f46e5"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <circle
                  cx={x}
                  cy={yNew}
                  r={isHovered ? 4.5 : 3}
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fill={isHovered ? '#1e293b' : '#64748b'}
                  fontWeight={isHovered ? '700' : '500'}
                >
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
