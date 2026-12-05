import React, { useEffect, useState } from 'react';

interface QuestionDiagramProps {
  svg?: string | null;
}

export const QuestionDiagram: React.FC<QuestionDiagramProps> = ({ svg }) => {
  const [isOpen, setIsOpen] = useState(false);
  const source = svg?.trim()
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    : undefined;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!source) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Phóng to hình minh họa"
        className="my-3 flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm"
      >
        <img
          src={source}
          alt="Hình minh họa cho câu hỏi"
          loading="lazy"
          className="h-auto max-h-64 w-full max-w-3xl object-contain"
        />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Hình minh họa phóng to"
            className="relative flex max-h-[90vh] w-full max-w-5xl items-center justify-center rounded-xl bg-white p-5 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Đóng hình phóng to"
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-slate-700 shadow hover:bg-slate-100"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
            <img
              src={source}
              alt="Hình minh họa cho câu hỏi, phóng to"
              className="h-auto max-h-[82vh] w-full max-w-full object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
};
