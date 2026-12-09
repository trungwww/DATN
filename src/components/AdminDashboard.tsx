import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdminAttemptStats,
  AdminDraftQuestion,
  AdminGuestPageResponse,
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
  setUserStatusApi,
} from '../services/api';
import {
  getSubjectAccentClass,
  getSubjectBadgeClasses,
} from '../utils/subjectColors';
import { AdminOverviewPanel } from './AdminOverviewPanel';
import { AdminGuestList } from './AdminGuestList';
import { AdminQuestionList } from './AdminQuestionList';
import { AdminUserList } from './AdminUserList';

type AdminTab = 'overview' | 'guests' | 'drafts' | 'users' | 'quizzes' | 'attempts';

const GUEST_PAGE_SIZE = 20;
const AUTO_SYNC_INTERVAL_MS = 60_000;

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'guests', label: 'Quản lý Khách' },
  { id: 'drafts', label: 'Duyệt câu hỏi' },
  { id: 'users', label: 'Quản lý Người dùng' },
  { id: 'quizzes', label: 'Đề thi & lượt làm' },
  { id: 'attempts', label: 'Lịch sử làm bài' },
];

interface AdminDashboardProps {
  currentAdminId?: string;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentAdminId, onLogout }) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [guestPage, setGuestPage] = useState<AdminGuestPageResponse>({
    guests: [],
    total: 0,
    limit: GUEST_PAGE_SIZE,
    offset: 0,
  });
  const [draftQuestions, setDraftQuestions] = useState<AdminDraftQuestion[]>([]);
  const [draftFilter, setDraftFilter] = useState<'draft' | 'approved' | 'all'>('draft');
  const [users, setUsers] = useState<AdminUserStats[]>([]);
  const [quizzes, setQuizzes] = useState<AdminQuizStats[]>([]);
  const [attempts, setAttempts] = useState<AdminAttemptStats[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuestPageLoading, setIsGuestPageLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const loadRequestIdRef = useRef(0);
  const guestOffsetRef = useRef(0);
  const busyIdRef = useRef<string | null>(null);
  busyIdRef.current = busyId;
  guestOffsetRef.current = guestPage.offset;

  const loadDashboard = useCallback(async (guestOffset = 0, silent = false) => {
    const requestId = ++loadRequestIdRef.current;
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const [overviewData, guestData, draftData, userData, quizData, attemptData] =
        await Promise.all([
          getAdminOverviewApi(),
          listAdminGuestsApi({ limit: GUEST_PAGE_SIZE, offset: guestOffset }),
          listAdminDraftQuestionsApi('all'),
          listAdminUsersApi(),
          listAdminQuizStatsApi(),
          listAdminAttemptsApi(),
        ]);
      // A newer load or a pending mutation owns the state; drop this stale response.
      if (requestId !== loadRequestIdRef.current) return;
      if (
        guestData.total > 0 &&
        guestData.guests.length === 0 &&
        guestOffset >= guestData.total
      ) {
        const lastOffset = Math.max(
          0,
          Math.floor((guestData.total - 1) / GUEST_PAGE_SIZE) * GUEST_PAGE_SIZE
        );
        setGuestPage(await listAdminGuestsApi({ limit: GUEST_PAGE_SIZE, offset: lastOffset }));
      } else {
        setGuestPage(guestData);
      }
      setOverview(overviewData);
      setDraftQuestions(draftData);
      setUsers(userData);
      setQuizzes(quizData);
      setAttempts(attemptData);
    } catch (cause) {
      if (requestId !== loadRequestIdRef.current) return;
      if (!silent) {
        setError(cause instanceof Error ? cause.message : 'Không thể tải dữ liệu quản trị.');
      }
    } finally {
      if (!silent && requestId === loadRequestIdRef.current) setIsLoading(false);
    }
  }, []);

  const syncAfterMutation = useCallback(() => {
    void loadDashboard(guestOffsetRef.current, true);
  }, [loadDashboard]);

  useEffect(() => {
    void loadDashboard(0);
  }, [loadDashboard]);

  useEffect(() => {
    const syncIfIdle = () => {
      if (document.visibilityState !== 'visible' || busyIdRef.current) return;
      void loadDashboard(guestOffsetRef.current, true);
    };
    const intervalId = window.setInterval(syncIfIdle, AUTO_SYNC_INTERVAL_MS);
    window.addEventListener('focus', syncIfIdle);
    document.addEventListener('visibilitychange', syncIfIdle);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncIfIdle);
      document.removeEventListener('visibilitychange', syncIfIdle);
    };
  }, [loadDashboard]);

  const handleGuestPageChange = async (nextOffset: number) => {
    setIsGuestPageLoading(true);
    setError(null);
    try {
      const page = await listAdminGuestsApi({
        limit: GUEST_PAGE_SIZE,
        offset: nextOffset,
      });
      setGuestPage(page);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể tải danh sách khách.');
    } finally {
      setIsGuestPageLoading(false);
    }
  };

  const toggleGuestBlock = async (guest: AdminGuestStats) => {
    const nextBlocked = !guest.isBlocked;
    const prevPage = guestPage;

    loadRequestIdRef.current += 1;

    setError(null);
    setBusyId(guest.guestId);
    setGuestPage((prev) => ({
      ...prev,
      guests: prev.guests.map((g) =>
        g.guestId === guest.guestId
          ? { ...g, isBlocked: nextBlocked, is_blocked: nextBlocked }
          : g
      ),
    }));

    try {
      await setGuestBlockedApi(guest.guestId, nextBlocked);
      setActionMessage(
        nextBlocked
          ? `Đã chặn phiên Guest #${guest.guestId.slice(0, 8)}.`
          : `Đã bỏ chặn phiên Guest #${guest.guestId.slice(0, 8)}.`
      );
      syncAfterMutation();
    } catch (cause) {
      setGuestPage(prevPage);
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật trạng thái Guest.');
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveDraft = async (item: AdminDraftQuestion) => {
    const prevDrafts = draftQuestions;
    const prevOverview = overview;
    const nowIso = new Date().toISOString();

    // Optimistic UI update so Admin sees the status change immediately without reloading
    loadRequestIdRef.current += 1;
    setError(null);
    setBusyId(item.id);
    setDraftQuestions((prev) =>
      prev.map((q) =>
        q.id === item.id ? { ...q, status: 'approved', approvedAt: nowIso } : q
      )
    );
    if (item.status === 'draft') {
      setOverview((prev) =>
        prev
          ? { ...prev, pendingDraftQuestions: Math.max(0, prev.pendingDraftQuestions - 1) }
          : prev
      );
    }

    try {
      const { publishedQuizId } = await approveDraftQuestionApi(item.id);
      if (publishedQuizId) {
        setQuizzes((prev) =>
          prev.map((q) => (q.id === publishedQuizId ? { ...q, isPublic: true } : q))
        );
        setActionMessage(
          `Đã duyệt câu hỏi và công khai đề "${item.quizTitle}" trong kho đề thi.`
        );
      } else {
        setActionMessage(
          item.quizId
            ? 'Đã duyệt câu hỏi. Đề gốc thuộc phiên Guest hoặc đã bị xóa nên không được công khai.'
            : 'Đã duyệt câu hỏi. Người tạo chưa lưu bộ đề nên chưa có đề để công khai.'
        );
      }
      syncAfterMutation();
    } catch (cause) {
      setDraftQuestions(prevDrafts);
      setOverview(prevOverview);
      setError(cause instanceof Error ? cause.message : 'Không thể duyệt câu hỏi.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteDraft = async (item: AdminDraftQuestion) => {
    const prevDrafts = draftQuestions;
    const prevOverview = overview;

    // Optimistic UI removal with rollback on failure
    loadRequestIdRef.current += 1;
    setError(null);
    setBusyId(item.id);
    setDraftQuestions((prev) => prev.filter((q) => q.id !== item.id));
    if (item.status === 'draft') {
      setOverview((prev) =>
        prev
          ? { ...prev, pendingDraftQuestions: Math.max(0, prev.pendingDraftQuestions - 1) }
          : prev
      );
    }

    try {
      await deleteDraftQuestionApi(item.id);
      setActionMessage('Đã xóa câu hỏi khỏi cơ sở dữ liệu.');
      syncAfterMutation();
    } catch (cause) {
      setDraftQuestions(prevDrafts);
      setOverview(prevOverview);
      setError(cause instanceof Error ? cause.message : 'Không thể xóa câu hỏi.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleUserStatus = async (user: AdminUserStats) => {
    const nextStatus = user.status === 'banned' ? 'active' : 'banned';
    if (
      nextStatus === 'banned' &&
      !window.confirm(
        `Khóa tài khoản "${user.displayName}"? Người dùng sẽ bị đăng xuất khỏi mọi phiên đang mở.`
      )
    ) {
      return;
    }
    const prevUsers = users;

    loadRequestIdRef.current += 1;

    setError(null);
    setBusyId(user.id);
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    );

    try {
      await setUserStatusApi(user.id, nextStatus);
      setActionMessage(
        nextStatus === 'banned'
          ? `Đã khóa tài khoản "${user.displayName}".`
          : `Đã mở khóa tài khoản "${user.displayName}".`
      );
      syncAfterMutation();
    } catch (cause) {
      setUsers(prevUsers);
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      setBusyId(null);
    }
  };

  const updateVisibility = async (quiz: AdminQuizStats) => {
    const prevQuizzes = quizzes;
    const nextPublic = !quiz.isPublic;
    loadRequestIdRef.current += 1;
    setError(null);
    setBusyId(quiz.id);
    setQuizzes((prev) =>
      prev.map((q) => (q.id === quiz.id ? { ...q, isPublic: nextPublic } : q))
    );
    try {
      await setQuizVisibilityApi(quiz.id, nextPublic);
      setActionMessage(
        nextPublic
          ? `Đã hiện đề "${quiz.title}" trong kho đề công khai.`
          : `Đã ẩn đề "${quiz.title}" khỏi kho đề công khai.`
      );
      syncAfterMutation();
    } catch (cause) {
      setQuizzes(prevQuizzes);
      setError(cause instanceof Error ? cause.message : 'Không thể cập nhật trạng thái đề.');
    } finally {
      setBusyId(null);
    }
  };

  const removeQuiz = async (quiz: AdminQuizStats) => {
    const confirmed = window.confirm(
      `Xóa vĩnh viễn đề "${quiz.title}"? Đề sẽ biến mất khỏi kho của người tạo và kho đề công khai; câu hỏi chờ duyệt của đề cũng bị xóa.`
    );
    if (!confirmed) return;
    const prevQuizzes = quizzes;
    loadRequestIdRef.current += 1;
    setError(null);
    setBusyId(quiz.id);
    setQuizzes((prev) => prev.filter((q) => q.id !== quiz.id));
    try {
      await deleteQuizApi(quiz.id);
      setDraftQuestions((prev) => prev.filter((q) => q.quizId !== quiz.id));
      setActionMessage(`Đã xóa đề "${quiz.title}".`);
      syncAfterMutation();
    } catch (cause) {
      setQuizzes(prevQuizzes);
      setError(cause instanceof Error ? cause.message : 'Không thể xóa đề thi.');
    } finally {
      setBusyId(null);
    }
  };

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
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadDashboard(guestPage.offset)}
            disabled={isLoading}
            className="rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? 'Đang tải...' : 'Làm mới dữ liệu'}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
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
            className="text-xs font-bold underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadDashboard(guestPage.offset)}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-sm">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="mt-3 text-sm font-semibold text-slate-600">
            Đang tải dữ liệu quản trị...
          </p>
        </div>
      ) : (
        <>
          {tab === 'overview' && overview && <AdminOverviewPanel overview={overview} />}

          {tab === 'guests' && (
            <AdminGuestList
              guests={guestPage.guests}
              total={guestPage.total}
              limit={guestPage.limit}
              offset={guestPage.offset}
              isLoadingPage={isGuestPageLoading}
              busyId={busyId}
              onPageChange={(nextOffset) => void handleGuestPageChange(nextOffset)}
              onToggleBlock={(guest) => void toggleGuestBlock(guest)}
            />
          )}

          {tab === 'drafts' && (
            <AdminQuestionList
              questions={draftQuestions}
              filter={draftFilter}
              busyId={busyId}
              onFilterChange={setDraftFilter}
              onApprove={(item) => void handleApproveDraft(item)}
              onDelete={(item) => void handleDeleteDraft(item)}
            />
          )}

          {tab === 'users' && (
            <AdminUserList
              users={users}
              currentAdminId={currentAdminId}
              busyId={busyId}
              onToggleStatus={(user) => void handleToggleUserStatus(user)}
            />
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
                          className={`rounded-full border px-2.5 py-1 font-semibold ${getSubjectBadgeClasses(
                            quiz.subject
                          )}`}
                        >
                          {quiz.subject}
                        </span>
                        <span>
                          {quiz.grade} · {quiz.totalQuestions} câu · Người tạo:{' '}
                          {quiz.creator}
                          {quiz.creatorEmail ? ` (${quiz.creatorEmail})` : ''}
                          {quiz.creatorType === 'guest' ? ' · Khách' : ''}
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
                className={`mr-2 inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${getSubjectBadgeClasses(
                  attempt.subject
                )}`}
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
