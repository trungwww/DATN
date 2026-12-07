import React from 'react';
import { AdminUserStats } from '../types';

interface AdminUserListProps {
  users: AdminUserStats[];
  currentAdminId?: string;
  busyId: string | null;
  onToggleStatus: (user: AdminUserStats) => void;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('vi-VN');
}

export const AdminUserList: React.FC<AdminUserListProps> = ({
  users,
  currentAdminId,
  busyId,
  onToggleStatus,
}) => {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Tài khoản</th>
            <th className="px-4 py-3">Vai trò</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3">Ngày đăng ký</th>
            <th className="px-4 py-3">Đăng nhập cuối</th>
            <th className="px-4 py-3">Đề / Bài làm</th>
            <th className="px-4 py-3">Điểm TB</th>
            <th className="px-4 py-3 text-right">Hành động</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((user) => {
            const isBanned = user.status === 'banned';
            const isSelf = currentAdminId === user.id;
            return (
              <tr key={user.id} className={isBanned ? 'bg-rose-50/40' : ''}>
                <td className="px-4 py-3">
                  <p className="font-bold text-slate-800">{user.displayName}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      user.role === 'admin'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {user.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isBanned
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {isBanned ? 'Đã khóa' : 'Hoạt động'}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{formatDate(user.createdAt)}</td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Chưa đăng nhập'}
                </td>
                <td className="px-4 py-3 text-xs text-slate-700">
                  <span className="font-bold">{user.createdQuizCount}</span> đề ·{' '}
                  <span className="font-bold">{user.attemptCount}</span> lượt
                </td>
                <td className="px-4 py-3 font-semibold text-slate-800">
                  {user.averageScore === null ? '—' : user.averageScore.toFixed(1)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled={busyId === user.id || isSelf}
                    title={isSelf ? 'Không thể tự khóa tài khoản của chính bạn' : undefined}
                    onClick={() => onToggleStatus(user)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                      isBanned
                        ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                    }`}
                  >
                    {isBanned ? 'Mở khóa' : 'Khóa'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {users.length === 0 && (
        <p className="px-6 py-10 text-center text-sm text-slate-500">
          Chưa có tài khoản người dùng nào.
        </p>
      )}
    </div>
  );
};
