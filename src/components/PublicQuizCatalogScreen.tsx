import React, { useEffect, useState } from 'react';
import { PublicQuizSummary } from '../types';
import { listPublicQuizzesApi } from '../services/api';

const SUBJECTS = ['Toán', 'Vật lí', 'Hóa học', 'Sinh học', 'Tin học', 'Tiếng Anh', 'Ngữ văn', 'Khác'];
const GRADES = [
  'Lớp 10',
  'Lớp 11',
  'Lớp 12',
  'Đại học',
  'Cao đẳng',
  'Khác',
  'Chưa phân loại',
];

interface PublicQuizCatalogScreenProps {
  onStartQuiz: (quizId: string) => void;
  onLogin?: () => void;
}

export const PublicQuizCatalogScreen: React.FC<PublicQuizCatalogScreenProps> = ({
  onStartQuiz,
  onLogin,
}) => {
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState('');
  const [search, setSearch] = useState('');
  const [quizzes, setQuizzes] = useState<PublicQuizSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
          <p className="text-sm font-bold text-emerald-700">Học cùng cộng đồng</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Kho đề thi công khai
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Chọn đề và làm bài ngay, không cần đăng nhập.
          </p>
        </div>
        {onLogin && (
          <button
            type="button"
            onClick={onLogin}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Đăng nhập để tạo đề
          </button>
        )}
      </header>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <label className="space-y-1.5 text-xs font-semibold text-slate-600">
          Môn học
          <select
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800"
          >
            <option value="">Tất cả môn học</option>
            {SUBJECTS.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-600">
          Lớp / cấp độ
          <select
            value={grade}
            onChange={(event) => setGrade(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800"
          >
            <option value="">Tất cả lớp</option>
            {GRADES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-600">
          Tìm kiếm
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tên đề, môn học, lớp..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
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
            <article key={quiz.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{quiz.subject}</span>
                <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-bold text-pink-700">{quiz.grade}</span>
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
                className="mt-5 w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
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
