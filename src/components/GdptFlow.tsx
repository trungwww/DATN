import React, { useMemo, useState } from 'react';
import {
  GdptDifficultyLabel,
  GdptGenerateResponse,
  PipelineStepEvent,
  QuizSet,
} from '../types';
import { generateGdptQuestionsStreamApi } from '../services/api';
import { MathText } from './MathText';
import { getGdptChapters } from '../data/gdptChapters';
import { chapterUsesAtlas } from '../data/gdptAtlas';
import { AtlasChapterBadge, AtlasFigure } from './AtlasFigure';

interface GdptFlowProps {
  onQuizCreated: (quizSet: QuizSet) => void;
}

const GDPT_SUBJECTS: { value: string; label: string }[] = [
  { value: 'Địa lí', label: 'Địa lý' },
  { value: 'Toán', label: 'Toán' },
  { value: 'Vật lí', label: 'Vật lý' },
  { value: 'Hóa học', label: 'Hóa' },
  { value: 'Sinh học', label: 'Sinh' },
  { value: 'Lịch sử', label: 'Lịch sử' },
  { value: 'Tiếng Anh', label: 'Tiếng Anh' },
  { value: 'Tin học', label: 'Tin học' },
  { value: 'Công nghệ', label: 'Công nghệ' },
  { value: 'GDCD', label: 'GDCD' },
];

const GDPT_GRADES = [
  'Lớp 12',
  'Lớp 11',
  'Lớp 10',
  'Lớp 9',
  'Lớp 8',
  'Lớp 7',
  'Lớp 6',
];

const GDPT_PRESETS: {
  label: string;
  mode: 'single' | 'batch';
  subject: string;
  grade: string;
  chapters: string[];
  questionsPerChapter: number;
}[] = [
  {
    label: 'Địa Lí 10 · Chương 1: Bản đồ (Đơn)',
    mode: 'single',
    subject: 'Địa lí',
    grade: 'Lớp 10',
    chapters: [
      'Chương 1: Sử dụng bản đồ trong học tập và đời sống',
    ],
    questionsPerChapter: 10,
  },
  {
    label: 'Địa Lí 10 · Batch 3 chương (30 câu)',
    mode: 'batch',
    subject: 'Địa lí',
    grade: 'Lớp 10',
    chapters: [
      'Chương 1: Sử dụng bản đồ trong học tập và đời sống',
      'Chương 2: Trái Đất và các hệ quả chuyển động',
      'Chương 3: Cấu trúc của Trái Đất, thạch quyển, thuyết kiến tạo mảng',
    ],
    questionsPerChapter: 10,
  },
  {
    label: 'Toán 10 · Mệnh đề và Tập hợp',
    mode: 'single',
    subject: 'Toán',
    grade: 'Lớp 10',
    chapters: ['Chương 1: Mệnh đề và Tập hợp'],
    questionsPerChapter: 10,
  },
  {
    label: 'Sinh học 12 · Cơ chế di truyền',
    mode: 'single',
    subject: 'Sinh học',
    grade: 'Lớp 12',
    chapters: ['Chương 1: Cơ chế di truyền và biến dị'],
    questionsPerChapter: 10,
  },
];

function getDifficultyCounts(total: number) {
  const recallUnderstanding = Math.round(total * 0.5);
  const application = Math.round(total * 0.3);
  const advancedApplication = Math.max(0, total - recallUnderstanding - application);
  return { recallUnderstanding, application, advancedApplication };
}

function getDifficultyBadgeClass(difficulty: GdptDifficultyLabel): string {
  switch (difficulty) {
    case 'Nhận biết':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'Thông hiểu':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Vận dụng':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Vận dụng cao':
      return 'bg-rose-50 text-rose-700 border-rose-200';
  }
}

export const GdptFlow: React.FC<GdptFlowProps> = ({ onQuizCreated }) => {
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [subject, setSubject] = useState<string>('Địa lí');
  const [customSubject, setCustomSubject] = useState<string>('');
  const [grade, setGrade] = useState<string>('Lớp 10');
  const [singleChapter, setSingleChapter] = useState<string>('');
  const [batchChapters, setBatchChapters] = useState<string[]>([]);
  const [questionsPerChapter, setQuestionsPerChapter] = useState<number>(10);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [logs, setLogs] = useState<PipelineStepEvent[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<GdptGenerateResponse | null>(null);
  const [resultView, setResultView] = useState<'cards' | 'json'>('cards');
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  const resolvedSubject = subject === '__custom__' ? customSubject.trim() : subject;

  const activeChapters = useMemo(() => {
    if (mode === 'single') {
      return singleChapter.trim() ? [singleChapter.trim()] : [];
    }
    return batchChapters.map((c) => c.trim()).filter(Boolean);
  }, [batchChapters, mode, singleChapter]);

  const catalogChapters = useMemo(
    () => getGdptChapters(resolvedSubject, grade),
    [resolvedSubject, grade]
  );
  const chapterOptions = useMemo(() => {
    const selected = mode === 'single' ? [singleChapter] : batchChapters;
    const extras = selected.filter((c) => c && !catalogChapters.includes(c));
    return [...catalogChapters, ...extras];
  }, [catalogChapters, mode, singleChapter, batchChapters]);

  const resetChapters = () => {
    setSingleChapter('');
    setBatchChapters([]);
  };

  const handleToggleChapter = (chapter: string) => {
    if (mode === 'single') {
      setSingleChapter((prev) => (prev === chapter ? '' : chapter));
      return;
    }
    setBatchChapters((prev) => {
      if (prev.includes(chapter)) return prev.filter((c) => c !== chapter);
      if (prev.length >= 8) return prev;
      return [...prev, chapter];
    });
  };

  const perChapterDist = getDifficultyCounts(questionsPerChapter);
  const totalEstimatedQuestions = activeChapters.length * questionsPerChapter;

  const handleApplyPreset = (preset: (typeof GDPT_PRESETS)[number]) => {
    setMode(preset.mode);
    if (GDPT_SUBJECTS.some((item) => item.value === preset.subject)) {
      setSubject(preset.subject);
      setCustomSubject('');
    } else {
      setSubject('__custom__');
      setCustomSubject(preset.subject);
    }
    setGrade(preset.grade);
    setQuestionsPerChapter(preset.questionsPerChapter);
    if (preset.mode === 'single') {
      setSingleChapter(preset.chapters[0] || '');
    } else {
      setBatchChapters([...preset.chapters]);
    }
    setErrorMsg(null);
  };

  const handleGenerate = async () => {
    if (!resolvedSubject) {
      setErrorMsg('Vui lòng chọn hoặc nhập tên Môn học.');
      return;
    }
    if (activeChapters.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất một Chương/Chủ đề thuộc GDPT 2018.');
      return;
    }
    if (
      activeChapters.some((c) => {
        const lower = c.toLowerCase();
        return lower === 'tất cả' || lower === 'all' || lower === 'toàn bộ';
      })
    ) {
      setErrorMsg(
        'Vui lòng nhập tên Chương/Chủ đề cụ thể thay vì "tất cả" để tránh quá tải và bảo đảm độ chính xác.'
      );
      return;
    }

    setIsGenerating(true);
    setErrorMsg(null);
    setResult(null);
    setCopiedJson(false);
    setLogs([
      {
        step: 'init',
        status: 'running',
        message: `Khởi tạo phiên sinh câu hỏi chuẩn GDPT 2018 (${resolvedSubject} · ${grade})...`,
        timestamp: new Date().toISOString(),
      },
    ]);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);

    try {
      const response = await generateGdptQuestionsStreamApi(
        {
          subject: resolvedSubject,
          grade,
          mode,
          chapters: activeChapters,
          questionsPerChapter,
        },
        (event) => {
          setLogs((prev) => [...prev, event]);
        },
        controller.signal
      );

      setResult(response);
      setResultView('cards');
    } catch (err) {
      setErrorMsg(
        controller.signal.aborted
          ? 'Quá thời gian xử lý (Timeout). Vui lòng thử lại với chủ đề ngắn hơn.'
          : err instanceof Error
            ? err.message
            : 'Không thể tạo câu hỏi GDPT 2018.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsGenerating(false);
    }
  };

  const jsonOutputText = useMemo(() => {
    if (!result) return '[]';
    return JSON.stringify(result.questions, null, 2);
  }, [result]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonOutputText);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setErrorMsg('Trình duyệt không cho phép sao chép tự động. Bạn có thể tải tệp .json.');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonOutputText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GDPT2018_${resolvedSubject}_${grade}.json`.replace(/\s+/g, '_');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Mode + Intro Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-indigo-600">
              menu_book
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Ngân hàng câu hỏi chuẩn Chương trình GDPT 2018
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            Sinh câu hỏi đúng chuẩn lớp/môn GDPT 2018, ma trận 50% Nhận biết–Thông hiểu · 30% Vận dụng · 20% Vận dụng cao, công thức LaTeX, chống ảo giác và xuất JSON hoặc đề thi ngay.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white p-1 border border-indigo-100 shadow-2xs shrink-0">
          <button
            type="button"
            onClick={() => setMode('single')}
            disabled={isGenerating}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'single'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Đơn chương
          </button>
          <button
            type="button"
            onClick={() => setMode('batch')}
            disabled={isGenerating}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'batch'
                ? 'bg-violet-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hàng loạt (Batch)
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-500">Mẫu nhanh GDPT 2018:</span>
        <div className="flex flex-wrap gap-2">
          {GDPT_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isGenerating}
              onClick={() => handleApplyPreset(preset)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">Môn học</label>
          <select
            value={subject}
            disabled={isGenerating}
            onChange={(e) => {
              setSubject(e.target.value);
              resetChapters();
            }}
            className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            {GDPT_SUBJECTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
            <option value="__custom__">Môn học khác (tự nhập)...</option>
          </select>
          {subject === '__custom__' && (
            <input
              type="text"
              value={customSubject}
              disabled={isGenerating}
              onChange={(e) => {
                setCustomSubject(e.target.value);
                resetChapters();
              }}
              placeholder="Ví dụ: Khoa học tự nhiên..."
              className="mt-2 w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800"
            />
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">Khối lớp</label>
          <select
            value={grade}
            disabled={isGenerating}
            onChange={(e) => {
              setGrade(e.target.value);
              resetChapters();
            }}
            className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            {GDPT_GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">
            {mode === 'batch' ? 'Số câu mỗi chương' : 'Số lượng câu hỏi'}
          </label>
          <select
            value={questionsPerChapter}
            disabled={isGenerating}
            onChange={(e) => setQuestionsPerChapter(Number(e.target.value))}
            className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value={5}>5 câu (lô nhỏ)</option>
            <option value={10}>10 câu (chuẩn GDPT)</option>
            <option value={15}>15 câu</option>
            <option value={20}>20 câu</option>
            <option value={30}>30 câu (lô tối đa)</option>
          </select>
        </div>
      </div>

      {/* Chapter Picker */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-slate-700 block">
          {mode === 'single'
            ? 'Chọn chương / chủ đề'
            : `Chọn các chương cần sinh hàng loạt (${batchChapters.length}/8 chương)`}
        </label>
        {chapterOptions.length > 0 ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Danh sách chương">
            {chapterOptions.map((chapter) => {
              const isSelected =
                mode === 'single' ? singleChapter === chapter : batchChapters.includes(chapter);
              const isLimitReached = mode === 'batch' && !isSelected && batchChapters.length >= 8;
              const showAtlasBadge = chapterUsesAtlas(resolvedSubject, grade, chapter);
              return (
                <button
                  key={chapter}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={isGenerating || isLimitReached}
                  onClick={() => handleToggleChapter(chapter)}
                  className={`max-w-full px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                    isSelected
                      ? mode === 'single'
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                        : 'border-violet-600 bg-violet-600 text-white shadow-2xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700'
                  }`}
                >
                  <span className="inline-flex max-w-full flex-wrap items-center gap-1.5">
                    <span>{chapter}</span>
                    {showAtlasBadge && (
                      <AtlasChapterBadge
                        className={
                          isSelected
                            ? 'border-white/40 bg-white/20 text-white'
                            : undefined
                        }
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
            Chưa có danh sách chương cho {resolvedSubject || 'môn học này'} · {grade}. Hãy chọn môn hoặc lớp khác.
          </p>
        )}
      </div>

      {/* Matrix Summary + Generate Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="space-y-1 text-xs text-slate-600">
          <div className="font-bold text-slate-900">
            Ma trận độ khó tự động ({totalEstimatedQuestions} câu · {activeChapters.length} chương):
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Nhận biết – Thông hiểu: <strong>{perChapterDist.recallUnderstanding * activeChapters.length}</strong> (50%)
            </span>
            <span>·</span>
            <span>
              Vận dụng: <strong>{perChapterDist.application * activeChapters.length}</strong> (30%)
            </span>
            <span>·</span>
            <span>
              Vận dụng cao: <strong>{perChapterDist.advancedApplication * activeChapters.length}</strong> (20%)
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          id="btn-gdpt-generate"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/20 transition-all inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <span
            className={`material-symbols-outlined text-[18px] ${
              isGenerating ? 'animate-spin' : ''
            }`}
          >
            {isGenerating ? 'progress_activity' : 'auto_awesome'}
          </span>
          <span>
            {isGenerating ? 'Đang sinh câu hỏi...' : 'Sinh ngân hàng câu hỏi'}
          </span>
        </button>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-start gap-2.5"
        >
          <span className="material-symbols-outlined text-[18px] text-rose-600 shrink-0">
            error
          </span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Progress Logs */}
      {(isGenerating || logs.length > 0) && !result && !errorMsg && (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-2">
          {logs.map((ev, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
              <span
                className={`material-symbols-outlined text-[16px] ${
                  ev.status === 'completed'
                    ? 'text-emerald-600'
                    : ev.status === 'warning'
                      ? 'text-amber-600'
                      : 'text-indigo-600 animate-spin'
                }`}
              >
                {ev.status === 'completed'
                  ? 'check_circle'
                  : ev.status === 'warning'
                    ? 'warning'
                    : 'sync'}
              </span>
              <span>{ev.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Empty Anti-Hallucination Result */}
      {result && result.questions.length === 0 && (
        <div
          role="status"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900 space-y-2"
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            <span className="material-symbols-outlined text-[20px] text-amber-600">
              verified_user
            </span>
            <span>Cơ chế chống ảo giác đã kích hoạt (Mảng JSON rỗng [])</span>
          </div>
          <p className="text-xs leading-relaxed">
            {result.emptyReason ||
              'Không thể tạo câu hỏi cho chủ đề này, vui lòng kiểm tra lại Môn học / Khối lớp / Chương thuộc GDPT 2018.'}
          </p>
        </div>
      )}

      {/* Results Display */}
      {result && result.questions.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h4 className="font-bold text-sm sm:text-base text-slate-900">
                Đã sinh {result.questions.length} câu hỏi · {result.subject} ({result.grade})
              </h4>
              {result.warnings && result.warnings.length > 0 && (
                <p className="text-xs text-amber-700 mt-0.5">{result.warnings.join(' ')}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setResultView('cards')}
                  className={`px-3 py-1 rounded-md cursor-pointer ${
                    resultView === 'cards' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  Xem câu hỏi
                </button>
                <button
                  type="button"
                  onClick={() => setResultView('json')}
                  className={`px-3 py-1 rounded-md cursor-pointer ${
                    resultView === 'json' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  JSON Ngân hàng
                </button>
              </div>

              {result.quizSet && (
                <button
                  type="button"
                  onClick={() => onQuizCreated(result.quizSet!)}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">play_circle</span>
                  Lưu & Mở làm bài / Xuất Word
                </button>
              )}
            </div>
          </div>

          {resultView === 'cards' ? (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
              {result.questions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-indigo-700">
                        Câu {qIdx + 1}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getDifficultyBadgeClass(
                          q.difficulty
                        )}`}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                    {q.chapter && (
                      <span className="text-[11px] font-medium text-slate-500">
                        {q.chapter}
                      </span>
                    )}
                  </div>

                  <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                    <MathText text={q.content} />
                  </div>

                  {(q.needsAtlas ||
                    chapterUsesAtlas(
                      result.subject,
                      result.grade,
                      q.chapter || ''
                    )) && (
                    <AtlasFigure
                      className="mt-1"
                      subject={result.subject}
                      grade={result.grade}
                      chapter={q.chapter}
                      markers={q.atlasMarkers}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = oIdx === q.correct_index;
                      const letter = String.fromCharCode(65 + oIdx);
                      return (
                        <div
                          key={oIdx}
                          className={`rounded-lg border px-3 py-2 text-xs flex items-start gap-2 ${
                            isCorrect
                              ? 'border-emerald-300 bg-emerald-50/80 text-emerald-900 font-semibold'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <span className="font-bold shrink-0">{letter}.</span>
                          <span className="flex-1">
                            <MathText text={opt} />
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-lg bg-white border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
                    <span className="font-bold text-indigo-700">Giải thích: </span>
                    <MathText text={q.explanation} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {copiedJson ? 'check' : 'content_copy'}
                  </span>
                  {copiedJson ? 'Đã sao chép' : 'Sao chép JSON'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  Tải tệp .json
                </button>
              </div>
              <pre className="max-h-[480px] overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100 font-mono">
                <code>{jsonOutputText}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
