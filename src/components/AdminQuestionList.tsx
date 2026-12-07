import React, { useState } from 'react';
import { AdminDraftQuestion } from '../types';
import {
  getDifficultyBadgeClasses,
  getDifficultyLabel,
  getSubjectBadgeClasses,
} from '../utils/subjectColors';
import { MathText } from './MathText';

interface AdminQuestionListProps {
  questions: AdminDraftQuestion[];
  filter: 'draft' | 'approved' | 'all';
  busyId: string | null;
  onFilterChange: (nextFilter: 'draft' | 'approved' | 'all') => void;
  onApprove: (item: AdminDraftQuestion) => void;
  onDelete: (item: AdminDraftQuestion) => void;
}

export const AdminQuestionList: React.FC<AdminQuestionListProps> = ({
  questions,
  filter,
  busyId,
  onFilterChange,
  onApprove,
  onDelete,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const filtered = questions.filter((q) => filter === 'all' || q.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['draft', 'Chờ duyệt (Draft)'],
              ['approved', 'Đã duyệt (Published)'],
              ['all', 'Tất cả'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onFilterChange(id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                filter === id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-slate-500">
          Hiển thị {filtered.length} câu hỏi
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 w-[44%]">Nội dung câu hỏi</th>
              <th className="px-4 py-3">Môn / Lớp</th>
              <th className="px-4 py-3">Độ khó</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <React.Fragment key={item.id}>
                  <tr className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        <MathText text={item.question.questionText} />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>
                          Nguồn:{' '}
                          {item.creatorType === 'guest'
                            ? `Guest (#${item.creatorId.slice(0, 8)})`
                            : 'User'}
                        </span>
                        {item.chapter && <span>· {item.chapter}</span>}
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          {isExpanded ? 'Thu gọn đáp án' : 'Xem đáp án & lời giải'}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getSubjectBadgeClasses(
                          item.subject
                        )}`}
                      >
                        {item.subject}
                      </span>
                      <p className="mt-1 text-xs font-medium text-slate-600">{item.grade}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getDifficultyBadgeClasses(
                          item.difficulty
                        )}`}
                      >
                        {getDifficultyLabel(item.difficulty)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                          item.status === 'approved'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {item.status === 'approved' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {item.status === 'draft' && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => onApprove(item)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                          >
                            Duyệt
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => onDelete(item)}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="bg-slate-50/70">
                      <td colSpan={5} className="px-4 pb-4 pt-1 space-y-3">
                        <div className="grid gap-2 sm:grid-cols-2">
                          {item.question.options.map((opt) => {
                            const isCorrect = opt.key === item.question.correctAnswer;
                            return (
                              <div
                                key={opt.key}
                                className={`rounded-xl border px-3 py-2 text-xs ${
                                  isCorrect
                                    ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                                    : 'border-slate-200 bg-white text-slate-700'
                                }`}
                              >
                                <span className="font-bold mr-1.5">{opt.key}.</span>
                                <MathText text={opt.text} />
                              </div>
                            );
                          })}
                        </div>
                        {item.question.explanation && (
                          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-xs text-slate-700">
                            <span className="font-bold text-indigo-800">Giải thích: </span>
                            <MathText text={item.question.explanation} />
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-6 py-10 text-center text-sm text-slate-500">
            Không có câu hỏi nào trong mục này.
          </p>
        )}
      </div>
    </div>
  );
};
