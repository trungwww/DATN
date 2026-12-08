import React, { useEffect, useMemo, useState } from 'react';
import { PublicQuizSummary } from '../types';
import { listPublicQuizzesApi } from '../services/api';
import {
  getSubjectsForGrade,
  isSubjectAvailableForGrade,
  SAMPLE_LEVELS,
} from '../utils/sampleQuizCatalog';
import { getSubjectAccentClass, getSubjectBadgeClasses } from '../utils/subjectColors';

interface PublicQuizCatalogScreenProps {
  onStartQuiz: (quizId: string) => void;
  onCreateQuiz?: () => void;
  onLogin?: () => void;
}

export const PublicQuizCatalogScreen: React.FC<PublicQuizCatalogScreenProps> = ({
  onStartQuiz,
  onCreateQuiz,
  onLogin,
}) => {
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState('');
  const [search, setSearch] = useState('');
  const [quizzes, setQuizzes] = useState<PublicQuizSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const availableSubjects = useMemo(() => (grade ? getSubjectsForGrade(grade) : []), [grade]);

  const handleGradeChange = (nextGrade: string) => {
    setGrade(nextGrade);
    if (!nextGrade || !isSubjectAvailableForGrade(subject, nextGrade)) {
      setSubject('');
    }
  };

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setError(null);
      void listPublicQuizzesApi({ subject, grade, search })
        .then((items) => {
          if (active) setQuizzes(items);
        })
        .catch((cause) => {
          if (active) {
            setError(cause instanceof Error ? cause.message : 'Không thể tải kho đề thi.');
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [subject, grade, search]);

  return (
    <section className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-indigo-700">Học cùng cộng đồng</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Kho đề thi công khai
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Không cần đăng nhập vẫn có thể làm bài thử. Chọn đề hoặc tự tạo đề AI mới ngay.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {onCreateQuiz && (
            <button
              type="button"
              onClick={onCreateQuiz}
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 cursor-pointer"
            >
              Tạo đề ngay
            </button>
          )}
          {onLogin && (
            <button
              type="button"
              onClick={onLogin}
              className="rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 cursor-pointer"
            >
              Đăng nhập để lưu hồ sơ
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <label className="space-y-1.5 text-xs font-semibold text-slate-600">
          Lớp / cấp độ
          <select
            value={grade}
            onChange={(event) => handleGradeChange(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">Tất cả lớp</option>
            {SAMPLE_LEVELS.map((level) => (
              <optgroup key={level.id} label={level.label}>
                {level.grades.map((item) => <option key={item}>{item}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-600">
          Môn học
          <select
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            disabled={!grade}
            title={grade ? undefined : 'Chọn lớp trước để lọc theo môn'}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="">{grade ? 'Tất cả môn học' : 'Chọn lớp trước'}</option>
            {availableSubjects.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-600">
          Tìm kiếm
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tên đề, môn học, lớp..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </label>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}
      {isLoading ? (
        <p className="py-12 text-center text-sm font-medium text-slate-500">Đang tải đề thi...</p>
      ) : quizzes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="font-bold text-slate-800">Chưa có đề thi phù hợp</p>
          <p className="mt-1 text-sm text-slate-500">Thử thay đổi môn học, lớp hoặc từ khóa tìm kiếm.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quizzes.map((quiz) => (
            <article key={quiz.id} className="relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg">
              <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${getSubjectAccentClass(quiz.subject)}`} />
              <div className="flex flex-wrap gap-2">
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${getSubjectBadgeClasses(quiz.subject)}`}>{quiz.subject}</span>
                <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">{quiz.grade}</span>
              </div>
              <h2 className="mt-4 line-clamp-2 text-lg font-bold text-slate-900">{quiz.title}</h2>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
                <span>{quiz.totalQuestions} câu hỏi</span>
                <span>{quiz.recommendedMinutes} phút</span>
                <span>{quiz.attemptCount.toLocaleString('vi-VN')} lượt làm</span>
              </div>
              <button
                type="button"
                onClick={() => onStartQuiz(quiz.id)}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700"
              >
                Làm bài ngay
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
