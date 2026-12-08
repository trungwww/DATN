import React from 'react';
import { AdminGuestStats } from '../types';

interface AdminGuestListProps {
  guests: AdminGuestStats[];
  total: number;
  limit: number;
  offset: number;
  isLoadingPage: boolean;
  busyId: string | null;
  onPageChange: (nextOffset: number) => void;
  onToggleBlock: (guest: AdminGuestStats) => void;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('vi-VN');
}

export const AdminGuestList: React.FC<AdminGuestListProps> = ({
  guests,
  total,
  limit,
  offset,
  isLoadingPage,
  busyId,
  onPageChange,
  onToggleBlock,
}) => {
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const startIndex = total === 0 ? 0 : offset + 1;
  const endIndex = Math.min(total, offset + guests.length);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Guest ID</th>
              <th className="px-4 py-3">Ngày tạo</th>
              <th className="px-4 py-3">Hoạt động gần nhất</th>
              <th className="px-4 py-3">Đề đã tạo (Hôm nay / Tổng)</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guests.map((guest) => (
              <tr key={guest.guestId} className={guest.isBlocked ? 'bg-rose-50/40' : ''}>
                <td className="px-4 py-3">
                  <p className="font-mono text-xs font-bold text-slate-800">{guest.guestId}</p>
                  {guest.mergedUserId && (
                    <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
                      Đã gộp vào User:{' '}
                      {guest.mergedUserName
                        ? `${guest.mergedUserName}${guest.mergedUserEmail ? ` (${guest.mergedUserEmail})` : ''}`
                        : `${guest.mergedUserId.slice(0, 14)}...`}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {formatDate(guest.createdAt)}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {formatDate(guest.lastActiveAt)}
                </td>
                <td className="px-4 py-3">
                  <span className="font-bold text-slate-900">{guest.dailyGeneratedCount}</span>{' '}
                  <span className="text-xs text-slate-500">/ {guest.generatedCount}</span>
                </td>
                <td className="px-4 py-3">
                  {guest.isBlocked ? (
                    <span className="inline-flex rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                      Đã chặn
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      Đang hoạt động
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled={busyId === guest.guestId}
                    onClick={() => onToggleBlock(guest)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                      guest.isBlocked
                        ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border border-rose-300 bg-rose-600 text-white hover:bg-rose-700'
                    }`}
                  >
                    {guest.isBlocked ? 'Bỏ chặn' : 'Chặn'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {guests.length === 0 && (
          <p className="px-6 py-10 text-center text-sm text-slate-500">
            {isLoadingPage ? 'Đang tải danh sách khách...' : 'Chưa có phiên khách nào.'}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <span>
          Hiển thị{' '}
          <strong className="text-slate-900">
            {startIndex}–{endIndex}
          </strong>{' '}
          trên tổng <strong className="text-slate-900">{total}</strong> phiên khách
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isLoadingPage || offset <= 0}
            onClick={() => onPageChange(Math.max(0, offset - limit))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Trang trước
          </button>
          <span className="px-2 font-semibold text-slate-700">
            Trang {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={isLoadingPage || offset + limit >= total}
            onClick={() => onPageChange(offset + limit)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            Trang sau
          </button>
        </div>
      </div>
    </div>
  );
};
