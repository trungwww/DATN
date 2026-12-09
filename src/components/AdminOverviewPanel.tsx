import React from 'react';
import { AdminOverview, AdminTodayQuizCreation } from '../types';
import { AdminGuestChart } from './AdminGuestChart';

interface AdminOverviewPanelProps {
  overview: AdminOverview;
}

function formatCreatedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
}

function creatorTypeBadge(item: AdminTodayQuizCreation): {
  label: string;
  className: string;
} {
  if (item.creatorType === 'guest') {
    return {
      label: 'Khách',
      className: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  if (item.creatorType === 'user') {
    return {
      label: 'User',
      className: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    };
  }
  return {
    label: 'Hệ thống',
    className: 'bg-slate-50 text-slate-700 border-slate-200',
  };
}

export const AdminOverviewPanel: React.FC<AdminOverviewPanelProps> = ({ overview }) => {
  const totalUsers = overview.totalUsers ?? overview.registeredUsers;
  const totalQuizzesCreatedToday =
    overview.totalQuizzesCreatedToday ?? overview.todayGenerations;
  const totalQuizzesCompleted =
    overview.totalQuizzesCompleted ?? overview.totalAttempts;
  const todayQuizCreations = overview.todayQuizCreations || [];

  const cards = [
    {
      label: 'Người dùng (Users)',
      value: totalUsers,
      sub: `${overview.uniqueVisitors.toLocaleString('vi-VN')} khách truy cập duy nhất`,
      valueClass: 'text-indigo-700',
      accentClass: 'border-t-indigo-600',
    },
    {
      label: 'Khách vãng lai (Guests)',
      value: overview.totalGuests,
      sub: `${overview.totalVisits.toLocaleString('vi-VN')} tổng lượt truy cập`,
      valueClass: 'text-emerald-700',
      accentClass: 'border-t-emerald-500',
    },
    {
      label: 'Tạo đề hôm nay (Quizzes)',
      value: totalQuizzesCreatedToday,
      sub: `${overview.totalQuizzes.toLocaleString('vi-VN')} tổng đề trong kho`,
      valueClass: 'text-violet-700',
      accentClass: 'border-t-violet-600',
    },
    {
      label: 'Hoàn thành bài thi (Completions)',
      value: totalQuizzesCompleted,
      sub: `${overview.pendingDraftQuestions.toLocaleString('vi-VN')} câu hỏi Draft chờ duyệt`,
      valueClass: 'text-amber-700',
      accentClass: 'border-t-amber-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <article
            key={card.label}
            className={`rounded-2xl border border-slate-200 border-t-4 ${card.accentClass} bg-white p-5 shadow-sm`}
          >
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {card.label}
            </p>
            <p className={`mt-2 text-3xl font-extrabold ${card.valueClass}`}>
              {card.value.toLocaleString('vi-VN')}
            </p>
            <p className="mt-2 text-xs text-slate-500">{card.sub}</p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Người tạo đề hôm nay
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Danh sách đề được tạo trong ngày kèm thông tin người tạo (user hoặc khách vãng lai).
            </p>
          </div>
          <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-800">
            {todayQuizCreations.length.toLocaleString('vi-VN')} đề
          </span>
        </div>

        {todayQuizCreations.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            Chưa có ai tạo đề hôm nay.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2 font-bold">Thời gian</th>
                  <th className="px-3 py-2 font-bold">Người tạo</th>
                  <th className="px-3 py-2 font-bold">Loại</th>
                  <th className="px-3 py-2 font-bold">Đề thi</th>
                  <th className="px-3 py-2 font-bold">Môn / Lớp</th>
                  <th className="px-3 py-2 font-bold">Số câu</th>
                </tr>
              </thead>
              <tbody>
                {todayQuizCreations.map((item) => {
                  const badge = creatorTypeBadge(item);
                  return (
                    <tr
                      key={item.quizId}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                        {formatCreatedAt(item.createdAt)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-slate-900">{item.creatorLabel}</div>
                        {item.creatorEmail && (
                          <div className="text-xs text-slate-500">{item.creatorEmail}</div>
                        )}
                        {item.creatorType === 'guest' && item.creatorId && (
                          <div className="font-mono text-[11px] text-slate-400">
                            {item.creatorId}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="max-w-[220px] truncate px-3 py-3 font-medium text-slate-800">
                        {item.quizTitle}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                        {item.subject} · {item.grade}
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-800">
                        {item.questionCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AdminGuestChart data={overview.guestDailyTraffic} />
    </div>
  );
};
