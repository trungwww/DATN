import React from 'react';
import { AdminOverview } from '../types';
import { AdminGuestChart } from './AdminGuestChart';

interface AdminOverviewPanelProps {
  overview: AdminOverview;
}

export const AdminOverviewPanel: React.FC<AdminOverviewPanelProps> = ({ overview }) => {
  const totalUsers = overview.totalUsers ?? overview.registeredUsers;
  const totalQuizzesCreatedToday =
    overview.totalQuizzesCreatedToday ?? overview.todayGenerations;
  const totalQuizzesCompleted =
    overview.totalQuizzesCompleted ?? overview.totalAttempts;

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

      <AdminGuestChart data={overview.guestDailyTraffic} />
    </div>
  );
};
