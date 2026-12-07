import React, { useCallback, useEffect, useState } from 'react';
import {
  AdminAttemptStats,
  AdminDraftQuestion,
  AdminGuestStats,
  AdminOverview,
  AdminQuizStats,
  AdminUserStats,
} from '../types';
import {
  approveDraftQuestionApi,
  deleteDraftQuestionApi,
  deleteQuizApi,
  getAdminOverviewApi,
  listAdminAttemptsApi,
  listAdminDraftQuestionsApi,
  listAdminGuestsApi,
  listAdminQuizStatsApi,
  listAdminUsersApi,
  setGuestBlockedApi,
  setQuizVisibilityApi,
} from '../services/api';
import {
  getDifficultyBadgeClasses,
  getDifficultyLabel,
  getSubjectAccentClass,
  getSubjectBadgeClasses,
} from '../utils/subjectColors';
import { AdminGuestChart } from './AdminGuestChart';
import { MathText } from './MathText';

type AdminTab = 'overview' | 'guests' | 'drafts' | 'users' | 'quizzes' | 'attempts';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'guests', label: 'Quản lý Guest' },
  { id: 'drafts', label: 'Duyệt câu hỏi' },
  { id: 'users', label: 'Quản lý tài khoản' },
  { id: 'quizzes', label: 'Đề thi & lượt làm' },
  { id: 'attempts', label: 'Lịch sử làm bài' },
];

export const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [guests, setGuests] = useState<AdminGuestStats[]>([]);
  const [draftQuestions, setDraftQuestions] = useState<AdminDraftQuestion[]>([]);
  const [draftFilter, setDraftFilter] = useState<'draft' | 'approved' | 'all'>('draft');
  const [users, setUsers] = useState<AdminUserStats[]>([]);
  const [quizzes, setQuizzes] = useState<AdminQuizStats[]>([]);
  const [attempts, setAttempts] = useState<AdminAttemptStats[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [overviewData, guestData, draftData, userData, quizData, attemptData] =
        await Promise.all([
          getAdminOverviewApi(),
          listAdminGuestsApi(),
          listAdminDraftQuestionsApi('all'),
          listAdminUsersApi(),
          listAdminQuizStatsApi(),
          listAdminAttemptsApi(),
        ]);
      setOverview(overviewData);
      setGuests(guestData);
      setDraftQuestions(draftData);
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
      setBusyId(quiz.id);
      await setQuizVisibilityApi(quiz.id, !quiz.isPublic);
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật trạng thái đề.');
    } finally {
      setBusyId(null);
    }
  };

  const removeQuiz = async (quiz: AdminQuizStats) => {
    try {
      setError(null);
      setBusyId(quiz.id);
      await deleteQuizApi(quiz.id);
      setActionMessage(`Đã xóa đề "${quiz.title}".`);
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể xóa đề thi.');
    } finally {
      setBusyId(null);
    }
  };

  const toggleGuestBlock = async (guest: AdminGuestStats) => {
    try {
      setError(null);
      setBusyId(guest.guestId);
      await setGuestBlockedApi(guest.guestId, !guest.isBlocked);
      setActionMessage(
        !guest.isBlocked
          ? `Đã chặn phiên Guest #${guest.guestId.slice(0, 8)}.`
          : `Đã bỏ chặn phiên Guest #${guest.guestId.slice(0, 8)}.`
      );
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật trạng thái Guest.');
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveDraft = async (item: AdminDraftQuestion) => {
    try {
      setError(null);
      setBusyId(item.id);
      await approveDraftQuestionApi(item.id);
      setActionMessage('Đã duyệt câu hỏi và đưa vào kho công khai.');
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể duyệt câu hỏi.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteDraft = async (item: AdminDraftQuestion) => {
    try {
      setError(null);
      setBusyId(item.id);
      await deleteDraftQuestionApi(item.id);
      setActionMessage('Đã xóa câu hỏi khỏi hàng chờ.');
      await loadDashboard();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể xóa câu hỏi.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredDrafts = draftQuestions.filter(
    (q) => draftFilter === 'all' || q.status === draftFilter
  );
  const pendingDraftCount = draftQuestions.filter((q) => q.status === 'draft').length;

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-indigo-700">QuizzAI Admin</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Trang quản trị hệ thống
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          disabled={isLoading}
          className="rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50 disabled:opacity-50 cursor-pointer"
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
            className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold cursor-pointer flex items-center gap-2 ${
              tab === item.id
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-indigo-50'
            }`}
          >
            <span>{item.label}</span>
            {item.id === 'drafts' && pendingDraftCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  tab === 'drafts' ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {pendingDraftCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      {actionMessage && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <span>{actionMessage}</span>
          <button
            type="button"
            onClick={() => setActionMessage(null)}
            className="text-xs font-bold underline"
          >
            Đóng
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {isLoading ? (
        <p className="py-12 text-center text-sm font-medium text-slate-500">
          Đang tải dữ liệu quản trị...
        </p>
      ) : (
        <>
          {tab === 'overview' && overview && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {[
                  ['Tổng User', overview.registeredUsers, 'text-indigo-700'],
                  ['Tổng Guest', overview.totalGuests, 'text-emerald-700'],
                  ['Tạo đề hôm nay', overview.todayGenerations, 'text-violet-700'],
                  ['Draft chờ duyệt', overview.pendingDraftQuestions, 'text-amber-700'],
                  ['Tổng đề thi', overview.totalQuizzes, 'text-slate-900'],
                  ['Lượt làm bài', overview.totalAttempts, 'text-slate-900'],
                ].map(([label, value, colorClass]) => (
                  <article
                    key={String(label)}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <p className="text-xs font-semibold text-slate-500">{label}</p>
                    <p className={`mt-2 text-3xl font-extrabold ${colorClass}`}>
                      {Number(value).toLocaleString('vi-VN')}
                    </p>
                  </article>
                ))}
              </div>

              <AdminGuestChart data={overview.guestDailyTraffic} />
            </div>
          )}

          {tab === 'guests' && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Guest ID</th>
                    <th className="px-4 py-3">Ngày tạo</th>
                    <th className="px-4 py-3">Truy cập gần nhất</th>
                    <th className="px-4 py-3">Đề đã tạo (Hôm nay / Tổng)</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {guests.map((guest) => (
                    <tr key={guest.guestId} className={guest.isBlocked ? 'bg-rose-50/40' : ''}>
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-bold text-slate-800">
                          {guest.guestId}
                        </p>
                        {guest.mergedUserId && (
                          <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                            Đã đồng bộ vào User: {guest.mergedUserId.slice(0, 14)}...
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
                        <span className="font-bold text-slate-900">
                          {guest.dailyGeneratedCount}
                        </span>{' '}
                        <span className="text-xs text-slate-500">/ {guest.generatedCount}</span>
                      </td>
                      <td className="px-4 py-3">
                        {guest.isBlocked ? (
                          <span className="inline-flex rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                            Đã chặn
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                            Hoạt động
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={busyId === guest.guestId}
                          onClick={() => void toggleGuestBlock(guest)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                            guest.isBlocked
                              ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                          }`}
                        >
                          {guest.isBlocked ? 'Bỏ chặn' : 'Chặn'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {guests.length === 0 && <EmptyState />}
            </div>
          )}

          {tab === 'drafts' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['draft', 'Chờ duyệt (Draft)'],
                      ['approved', 'Đã duyệt'],
                      ['all', 'Tất cả'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDraftFilter(id)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                        draftFilter === id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="text-xs font-semibold text-slate-500">
                  Hiển thị {filteredDrafts.length} câu hỏi
                </p>
              </div>

              <div className="space-y-4">
                {filteredDrafts.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-bold ${
                            item.status === 'approved'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {item.status === 'approved' ? 'Đã duyệt' : 'Draft'}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-semibold ${getSubjectBadgeClasses(item.subject)}`}
                        >
                          {item.subject}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-semibold ${getDifficultyBadgeClasses(item.difficulty)}`}
                        >
                          {getDifficultyLabel(item.difficulty)}
                        </span>
                        <span className="text-slate-500">
                          {item.grade} · {item.chapter || item.quizTitle} · Tạo bởi{' '}
                          {item.creatorType === 'guest'
                            ? `Guest (#${item.creatorId.slice(0, 8)})`
                            : 'User'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.status === 'draft' && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void handleApproveDraft(item)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                          >
                            Duyệt
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleDeleteDraft(item)}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>

                    <div className="text-sm font-bold text-slate-900">
                      <MathText text={item.question.questionText} />
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {item.question.options.map((opt) => {
                        const isCorrect = opt.key === item.question.correctAnswer;
                        return (
                          <div
                            key={opt.key}
                            className={`rounded-xl border px-3 py-2 text-xs ${
                              isCorrect
                                ? 'border-emerald-300 bg-emerald-50/70 font-semibold text-emerald-900'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            <span className="font-bold mr-1.5">{opt.key}.</span>
                            <MathText text={opt.text} />
                          </div>
                        );
                      })}
                    </div>

                    {item.question.explanation && (
                      <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 px-3 py-2 text-xs text-slate-700">
                        <span className="font-bold text-indigo-800">Giải thích: </span>
                        <MathText text={item.question.explanation} />
                      </div>
                    )}
                  </article>
                ))}
                {filteredDrafts.length === 0 && <EmptyState />}
              </div>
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
                      <td className="px-4 py-3">
                        {user.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                      </td>
                      <td className="px-4 py-3">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-3">
                        {user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Chưa đăng nhập'}
                      </td>
                      <td className="px-4 py-3">{user.createdQuizCount}</td>
                      <td className="px-4 py-3">{user.attemptCount}</td>
                      <td className="px-4 py-3">
                        {user.averageScore === null ? '—' : user.averageScore.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'quizzes' && (
            <div className="space-y-4">
              {quizzes.map((quiz) => (
                <article
                  key={quiz.id}
                  className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-1 ${getSubjectAccentClass(quiz.subject)}`}
                  />
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-bold text-slate-900">{quiz.title}</h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span
                          className={`rounded-full border px-2.5 py-1 font-semibold ${getSubjectBadgeClasses(quiz.subject)}`}
                        >
                          {quiz.subject}
                        </span>
                        <span>
                          {quiz.grade} · {quiz.totalQuestions} câu · Người tạo: {quiz.creator}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-600">
                        {quiz.attemptCount} lượt làm · Điểm trung bình:{' '}
                        {quiz.averageScore === null ? '—' : quiz.averageScore.toFixed(1)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyId === quiz.id}
                        onClick={() => void updateVisibility(quiz)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        {quiz.isPublic ? 'Ẩn đề' : 'Hiện đề'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === quiz.id}
                        onClick={() => void removeQuiz(quiz)}
                        className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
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
                              <td className="py-2">
                                {attempt.correctCount}/{attempt.totalQuestions}
                              </td>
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

          {tab === 'attempts' && <AttemptsTable attempts={attempts} />}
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
              <span
                className={`mr-2 inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${getSubjectBadgeClasses(attempt.subject)}`}
              >
                {attempt.subject}
              </span>
              <span className="text-slate-500">{attempt.grade}</span>
            </td>
            <td className="px-4 py-3">
              {attempt.score.toFixed(1)}/10 ({attempt.correctCount}/{attempt.totalQuestions})
            </td>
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
