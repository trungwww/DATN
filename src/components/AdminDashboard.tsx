import React, { useCallback, useEffect, useState } from 'react';
import {
  AdminAttemptStats,
  AdminOverview,
  AdminQuizStats,
  AdminUserStats,
} from '../types';
import {
  deleteQuizApi,
  getAdminOverviewApi,
  listAdminAttemptsApi,
  listAdminQuizStatsApi,
  listAdminUsersApi,
  setQuizVisibilityApi,
} from '../services/api';
import { getSubjectAccentClass, getSubjectBadgeClasses } from '../utils/subjectColors';

type AdminTab = 'overview' | 'users' | 'quizzes' | 'attempts';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Thống kê tổng quan' },
  { id: 'users', label: 'Quản lý tài khoản' },
  { id: 'quizzes', label: 'Đề thi & lượt làm' },
  { id: 'attempts', label: 'Lịch sử làm bài' },
];

export const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<AdminUserStats[]>([]);
  const [quizzes, setQuizzes] = useState<AdminQuizStats[]>([]);
  const [attempts, setAttempts] = useState<AdminAttemptStats[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [overviewData, userData, quizData, attemptData] = await Promise.all([
        getAdminOverviewApi(),
        listAdminUsersApi(),
        listAdminQuizStatsApi(),
        listAdminAttemptsApi(),
      ]);
      setOverview(overviewData);
      setUsers(userData);
      setQuizzes(quizData);
      setAttempts(attemptData);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể tải dữ liệu quản trị.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const updateVisibility = async (quiz: AdminQuizStats) => {
    try {
      setError(null);
      await setQuizVisibilityApi(quiz.id, !quiz.isPublic);
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật trạng thái đề.');
    }
  };

  const removeQuiz = async (quiz: AdminQuizStats) => {
    if (!window.confirm(`Xóa đề "${quiz.title}"? Thao tác này không thể hoàn tác.`)) return;
    try {
      setError(null);
      await deleteQuizApi(quiz.id);
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể xóa đề thi.');
    }
  };

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-indigo-700">QuizzAI</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Trang quản trị</h1>
        </div>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          disabled={isLoading}
          className="rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50 disabled:opacity-50"
        >
          Làm mới dữ liệu
        </button>
      </header>

      <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold ${
              tab === item.id ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-indigo-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}
      {isLoading ? (
        <p className="py-12 text-center text-sm font-medium text-slate-500">Đang tải dữ liệu quản trị...</p>
      ) : (
        <>
          {tab === 'overview' && overview && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {[
                ['Khách truy cập', overview.uniqueVisitors],
                ['Tổng lượt truy cập', overview.totalVisits],
                ['Tài khoản', overview.registeredUsers],
                ['Đề thi', overview.totalQuizzes],
                ['Lượt làm bài', overview.totalAttempts],
              ].map(([label, value]) => (
                <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{label}</p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900">
                    {Number(value).toLocaleString('vi-VN')}
                  </p>
                </article>
              ))}
            </div>
          )}

          {tab === 'users' && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Tài khoản</th>
                    <th className="px-4 py-3">Vai trò</th>
                    <th className="px-4 py-3">Ngày đăng ký</th>
                    <th className="px-4 py-3">Đăng nhập cuối</th>
                    <th className="px-4 py-3">Đề đã tạo</th>
                    <th className="px-4 py-3">Bài đã làm</th>
                    <th className="px-4 py-3">Điểm TB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-800">{user.displayName}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </td>
                      <td className="px-4 py-3">{user.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}</td>
                      <td className="px-4 py-3">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-3">{user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Chưa đăng nhập'}</td>
                      <td className="px-4 py-3">{user.createdQuizCount}</td>
                      <td className="px-4 py-3">{user.attemptCount}</td>
                      <td className="px-4 py-3">{user.averageScore === null ? '—' : user.averageScore.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'quizzes' && (
            <div className="space-y-4">
              {quizzes.map((quiz) => (
                <article key={quiz.id} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${getSubjectAccentClass(quiz.subject)}`} />
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-bold text-slate-900">{quiz.title}</h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span className={`rounded-full border px-2.5 py-1 font-semibold ${getSubjectBadgeClasses(quiz.subject)}`}>
                          {quiz.subject}
                        </span>
                        <span>{quiz.grade} · {quiz.totalQuestions} câu · Người tạo: {quiz.creator}</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-600">
                        {quiz.attemptCount} lượt làm · Điểm trung bình: {quiz.averageScore === null ? '—' : quiz.averageScore.toFixed(1)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void updateVisibility(quiz)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        {quiz.isPublic ? 'Ẩn đề' : 'Hiện đề'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void removeQuiz(quiz)}
                        className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                      >
                        Xóa đề
                      </button>
                    </div>
                  </div>
                  {quiz.attempts.length > 0 && (
                    <div className="mt-4 overflow-x-auto border-t border-slate-100 pt-3">
                      <table className="w-full min-w-[620px] text-left text-xs">
                        <thead className="text-slate-500">
                          <tr>
                            <th className="py-2">Người làm</th>
                            <th className="py-2">Điểm</th>
                            <th className="py-2">Đúng</th>
                            <th className="py-2">Thời gian</th>
                            <th className="py-2">Nộp lúc</th>
                          </tr>
                        </thead>
                        <tbody>
                          {quiz.attempts.map((attempt) => (
                            <tr key={attempt.id} className="border-t border-slate-50">
                              <td className="py-2">{attempt.participant}</td>
                              <td className="py-2">{attempt.score.toFixed(1)}/10</td>
                              <td className="py-2">{attempt.correctCount}/{attempt.totalQuestions}</td>
                              <td className="py-2">{formatDuration(attempt.durationSeconds)}</td>
                              <td className="py-2">{formatDate(attempt.submittedAt)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </article>
              ))}
              {quizzes.length === 0 && <EmptyState />}
            </div>
          )}

          {tab === 'attempts' && (
            <AttemptsTable attempts={attempts} />
          )}
        </>
      )}
    </section>
  );
};

const AttemptsTable: React.FC<{ attempts: AdminAttemptStats[] }> = ({ attempts }) => (
  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
    <table className="w-full min-w-[900px] text-left text-sm">
      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
        <tr>
          <th className="px-4 py-3">Người làm</th>
          <th className="px-4 py-3">Đề thi</th>
          <th className="px-4 py-3">Môn / Lớp</th>
          <th className="px-4 py-3">Điểm</th>
          <th className="px-4 py-3">Thời gian</th>
          <th className="px-4 py-3">Nộp lúc</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {attempts.map((attempt) => (
          <tr key={attempt.id}>
            <td className="px-4 py-3">{attempt.participant}</td>
            <td className="px-4 py-3 font-semibold">{attempt.quizTitle}</td>
            <td className="px-4 py-3">
              <span className={`mr-2 inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${getSubjectBadgeClasses(attempt.subject)}`}>
                {attempt.subject}
              </span>
              <span className="text-slate-500">{attempt.grade}</span>
            </td>
            <td className="px-4 py-3">{attempt.score.toFixed(1)}/10 ({attempt.correctCount}/{attempt.totalQuestions})</td>
            <td className="px-4 py-3">{formatDuration(attempt.durationSeconds)}</td>
            <td className="px-4 py-3">{formatDate(attempt.submittedAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
    {attempts.length === 0 && <EmptyState />}
  </div>
);

const EmptyState: React.FC = () => (
  <p className="px-6 py-10 text-center text-sm text-slate-500">Chưa có dữ liệu.</p>
);

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('vi-VN');
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes} phút ${String(seconds % 60).padStart(2, '0')} giây`;
}
