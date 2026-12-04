import React, { useEffect, useRef, useState } from 'react';
import { QuizHistoryResponse, SampleQuizSummary } from '../types';
import { getQuizHistoryApi, listSampleQuizzesApi } from '../services/api';

const SAMPLE_SUBJECTS = ['Toán', 'Lí', 'Hóa', 'Văn', 'Sinh', 'Sử', 'Địa', 'GDCD'] as const;
const SAMPLE_GRADES = ['Lớp 10', 'Lớp 11', 'Lớp 12'] as const;

interface SampleQuizzesTabProps {
  onStartSampleQuiz: (quizId: string) => void;
  initialSubject?: string;
  initialGrade?: string;
  onSelectionChange?: (subject: string, grade: string) => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.max(0, Math.floor(seconds % 60));
  if (mins === 0) return `${secs} giây`;
  return `${mins} phút ${secs.toString().padStart(2, '0')} giây`;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const SampleQuizzesTab: React.FC<SampleQuizzesTabProps> = ({
  onStartSampleQuiz,
  initialSubject = 'Toán',
  initialGrade = 'Lớp 12',
  onSelectionChange,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject);
  const [selectedGrade, setSelectedGrade] = useState<string>(initialGrade);
  const [openMenu, setOpenMenu] = useState<'subject' | 'grade' | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [quizzes, setQuizzes] = useState<SampleQuizSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [historyModalOpen, setHistoryModalOpen] = useState<boolean>(false);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState<QuizHistoryResponse | null>(null);

  const cancelCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpenMenu = (menu: 'subject' | 'grade') => {
    cancelCloseTimer();
    setOpenMenu(menu);
  };

  const handleScheduleClose = () => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 180);
  };

  useEffect(() => {
    return () => cancelCloseTimer();
  }, []);

  useEffect(() => {
    if (!selectedSubject || !selectedGrade) {
      setQuizzes([]);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);
    void listSampleQuizzesApi(selectedSubject, selectedGrade)
      .then((items) => {
        if (active) setQuizzes(items);
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : 'Không thể tải danh sách bộ đề mẫu.'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSubject, selectedGrade]);

  const handleSelectSubject = (subj: string) => {
    setSelectedSubject(subj);
    setOpenMenu(null);
    onSelectionChange?.(subj, selectedGrade);
  };

  const handleSelectGrade = (grd: string) => {
    setSelectedGrade(grd);
    setOpenMenu(null);
    onSelectionChange?.(selectedSubject, grd);
  };

  const handleOpenHistory = async (quizId: string) => {
    setHistoryModalOpen(true);
    setHistoryLoading(true);
    setHistoryError(null);
    setHistoryData(null);
    try {
      const data = await getQuizHistoryApi(quizId);
      setHistoryData(data);
    } catch (cause) {
      setHistoryError(
        cause instanceof Error ? cause.message : 'Không thể tải lịch sử lượt làm.'
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation bar with Hover Dropdowns for "Môn" and "Lớp" */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-emerald-50/70 via-white to-pink-50/40 p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Kho đề thi chuẩn theo Môn học &amp; Khối lớp
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Di chuột vào <span className="font-semibold text-emerald-700">Môn</span> hoặc{' '}
              <span className="font-semibold text-pink-600">Lớp</span> để chọn nhanh và vào làm bài ngay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Hover Dropdown: Môn */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu('subject')}
              onMouseLeave={handleScheduleClose}
            >
              <button
                type="button"
                id="sample-dropdown-subject-btn"
                aria-haspopup="listbox"
                aria-expanded={openMenu === 'subject'}
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'subject' ? null : 'subject'))
                }
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold shadow-2xs transition cursor-pointer ${
                  openMenu === 'subject'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-500'
                }`}
              >
                <span className="material-symbols-outlined text-[18px] text-emerald-700">
                  menu_book
                </span>
                <span>Môn:</span>
                <span className="text-emerald-700">{selectedSubject || 'Chọn môn'}</span>
                <span className="material-symbols-outlined text-[18px] text-slate-400">
                  expand_more
                </span>
              </button>

              {openMenu === 'subject' && (
                /* Invisible pt-2 hover bridge prevents flicker when moving cursor down */
                <div className="absolute left-0 top-full z-30 w-52 pt-2">
                  <div
                    role="listbox"
                    aria-label="Danh sách 8 môn học"
                    className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl ring-1 ring-black/5"
                  >
                    {SAMPLE_SUBJECTS.map((subj) => {
                      const active = selectedSubject === subj;
                      return (
                        <button
                          key={subj}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => handleSelectSubject(subj)}
                          className={`rounded-xl px-3 py-2 text-left text-xs font-bold transition cursor-pointer ${
                            active
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                          }`}
                        >
                          {subj}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Hover Dropdown: Lớp */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu('grade')}
              onMouseLeave={handleScheduleClose}
            >
              <button
                type="button"
                id="sample-dropdown-grade-btn"
                aria-haspopup="listbox"
                aria-expanded={openMenu === 'grade'}
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'grade' ? null : 'grade'))
                }
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold shadow-2xs transition cursor-pointer ${
                  openMenu === 'grade'
                    ? 'border-pink-500 bg-pink-50 text-pink-700'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-pink-400'
                }`}
              >
                <span className="material-symbols-outlined text-[18px] text-pink-600">
                  school
                </span>
                <span>Lớp:</span>
                <span className="text-pink-600">{selectedGrade || 'Chọn lớp'}</span>
                <span className="material-symbols-outlined text-[18px] text-slate-400">
                  expand_more
                </span>
              </button>

              {openMenu === 'grade' && (
                /* Invisible pt-2 hover bridge prevents flicker when moving cursor down */
                <div className="absolute left-0 top-full z-30 w-44 pt-2">
                  <div
                    role="listbox"
                    aria-label="Danh sách khối lớp"
                    className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl ring-1 ring-black/5"
                  >
                    {SAMPLE_GRADES.map((grd) => {
                      const active = selectedGrade === grd;
                      return (
                        <button
                          key={grd}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => handleSelectGrade(grd)}
                          className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                            active
                              ? 'bg-pink-600 text-white shadow-xs'
                              : 'text-slate-700 hover:bg-pink-50 hover:text-pink-700'
                          }`}
                        >
                          {grd}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selected state indicator */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-500">Đang hiển thị:</span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
              Môn {selectedSubject}
            </span>
            <span className="rounded-full bg-pink-100 px-3 py-1 font-bold text-pink-700">
              {selectedGrade}
            </span>
          </div>
          <span className="font-semibold text-slate-500">
            5 bộ đề cố định · Chuẩn 20 câu hỏi
          </span>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {/* Sample Quiz Cards Grid */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/70 p-5"
            />
          ))}
        </div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
          <p className="font-bold text-slate-800">
            Chưa có bộ đề mẫu cho {selectedSubject} - {selectedGrade}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Hãy thử chọn một môn học hoặc khối lớp khác.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quizzes.map((quiz) => (
            <article
              key={quiz.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                      {quiz.subject}
                    </span>
                    <span className="rounded-full bg-pink-50 px-2.5 py-1 text-[11px] font-bold text-pink-700">
                      {quiz.grade}
                    </span>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                    title="Tổng lượt làm bài công khai"
                  >
                    <span aria-hidden="true">👁</span>
                    <span>{quiz.attemptCount.toLocaleString('vi-VN')} lượt làm</span>
                  </span>
                </div>

                <h4 className="mt-3.5 text-base font-bold leading-snug text-slate-900">
                  {quiz.title}
                </h4>

                <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                  {quiz.totalQuestions} câu: {quiz.comprehensionCount} Thông hiểu,{' '}
                  {quiz.applicationCount} Vận dụng, {quiz.advancedApplicationCount} Nâng cao
                </p>

                <div className="mt-2.5 flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    {quiz.recommendedMinutes} phút
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onStartSampleQuiz(quiz.id)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#15803d] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#166534] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                  <span>Làm bài ngay</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleOpenHistory(quiz.id)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">bar_chart</span>
                  <span>Lịch sử / Thống kê lượt làm</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Attempt History / Stats Modal */}
      {historyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Lịch sử và thống kê lượt làm"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setHistoryModalOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl flex flex-col"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Thống kê công khai
                </p>
                <h3 className="mt-0.5 text-lg font-extrabold text-slate-900">
                  {historyData?.quizTitle || 'Đang tải thông tin đề thi...'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                aria-label="Đóng hộp thoại"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {historyLoading ? (
                <p className="py-10 text-center text-sm font-medium text-slate-500">
                  Đang tải dữ liệu lượt làm...
                </p>
              ) : historyError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
                >
                  {historyError}
                </div>
              ) : historyData ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                      <p className="text-xs font-semibold text-emerald-800">
                        Tổng lượt làm công khai
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-emerald-900">
                        {historyData.attemptCount.toLocaleString('vi-VN')}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-pink-100 bg-pink-50/70 p-4">
                      <p className="text-xs font-semibold text-pink-800">
                        Điểm trung bình
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-pink-900">
                        {historyData.averageScore !== null
                          ? `${historyData.averageScore.toFixed(2)} / 10`
                          : 'Chưa có'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-bold text-slate-800">
                      Các lượt làm gần nhất
                    </h4>
                    {historyData.attempts.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
                        Chưa có lượt nộp bài nào cho bộ đề này. Hãy là người đầu tiên chinh phục!
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-2xl border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                            <tr>
                              <th className="px-4 py-3">Người làm</th>
                              <th className="px-4 py-3">Điểm</th>
                              <th className="px-4 py-3">Đúng</th>
                              <th className="px-4 py-3">Thời gian</th>
                              <th className="px-4 py-3">Nộp lúc</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {historyData.attempts.map((item) => (
                              <tr key={item.id} className="hover:bg-slate-50/70">
                                <td className="px-4 py-3 font-semibold text-slate-800">
                                  {item.participant}
                                </td>
                                <td className="px-4 py-3 font-bold text-emerald-700">
                                  {item.score.toFixed(1)}
                                </td>
                                <td className="px-4 py-3 text-slate-600">
                                  {item.correctCount}/{item.totalQuestions}
                                </td>
                                <td className="px-4 py-3 text-slate-600">
                                  {formatDuration(item.durationSeconds)}
                                </td>
                                <td className="px-4 py-3 text-slate-500">
                                  {formatDateTime(item.submittedAt)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
