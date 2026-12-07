import React, { useCallback, useEffect, useState } from 'react';
import TikzJax from 'react-tikzjax';
import { sanitizeTikzCode } from '../utils/tikzValidation';

interface TikzFigureProps {
  tikzCode: string;
  onError?: (error: Error) => void;
}

export const TikzFigure: React.FC<TikzFigureProps> = ({ tikzCode, onError }) => {
  const safeCode = sanitizeTikzCode(tikzCode);
  const [renderError, setRenderError] = useState<string>();
  const [serverPreviewUrl, setServerPreviewUrl] = useState<string>();
  const [serverChecked, setServerChecked] = useState(false);

  const hasTikzJax =
    typeof window !== 'undefined' &&
    typeof (window as unknown as { process_tikz?: unknown }).process_tikz === 'function';

  const reportError = useCallback(
    (error: Error) => {
      setRenderError(error.message);
      onError?.(error);
    },
    [onError]
  );

  useEffect(() => {
    setRenderError(undefined);
    setServerPreviewUrl(undefined);
    setServerChecked(false);
  }, [tikzCode]);

  useEffect(() => {
    if (!safeCode) {
      reportError(new Error('Mã TikZ không hợp lệ hoặc có lệnh không được hỗ trợ.'));
    }
  }, [reportError, safeCode]);

  useEffect(() => {
    if (!safeCode || hasTikzJax) return;

    let cancelled = false;
    let objectUrl: string | undefined;
    const controller = new AbortController();

    const fetchServerPreview = async () => {
      try {
        const res = await fetch('/api/questions/tikz-preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tikzCode: safeCode }),
          signal: controller.signal,
        });
        if (!res.ok) {
          if (!cancelled) setServerChecked(true);
          return;
        }
        const data = (await res.json()) as { svg?: unknown };
        if (typeof data.svg === 'string' && data.svg.includes('<svg') && !cancelled) {
          objectUrl = URL.createObjectURL(new Blob([data.svg], { type: 'image/svg+xml' }));
          setServerPreviewUrl(objectUrl);
        }
      } catch {
        // Ignore abort or network errors; fallback UI will render cleanly
      } finally {
        if (!cancelled) setServerChecked(true);
      }
    };

    void fetchServerPreview();

    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [hasTikzJax, safeCode]);

  if (!safeCode) {
    return (
      <div className="my-4 flex justify-center" role="alert">
        <p className="text-xs text-red-700">Mã TikZ không hợp lệ; không thể hiển thị hình.</p>
      </div>
    );
  }

  if (renderError) {
    return (
      <div className="my-4 flex justify-center" role="alert">
        <p className="text-xs text-amber-800">{renderError}</p>
      </div>
    );
  }

  if (!hasTikzJax) {
    if (serverPreviewUrl) {
      return (
        <div className="my-4 flex justify-center">
          <img
            src={serverPreviewUrl}
            alt="Hình minh họa TikZ"
            className="mx-auto max-h-80 max-w-full object-contain"
          />
        </div>
      );
    }
    return (
      <div className="my-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left">
        <p className="text-xs font-medium text-slate-600">
          {serverChecked
            ? 'Hình minh họa TikZ (xuất đề LaTeX để biên dịch bằng XeLaTeX):'
            : 'Đang chuẩn bị hình minh họa TikZ...'}
        </p>
        <pre className="mt-2 overflow-x-auto rounded bg-white p-2 text-xs text-slate-700">
          <code>{safeCode}</code>
        </pre>
      </div>
    );
  }

  const source = tikzCode.trim();
  const hasFullEnvironment =
    /^\s*\\begin\{tikzpicture\}\s*[\s\S]*\\end\{tikzpicture\}\s*$/.test(source);
  const hasEnvironmentOptions = /^\s*\\begin\{tikzpicture\}\s*\[/.test(source);
  const content =
    hasFullEnvironment && !hasEnvironmentOptions
      ? source
      : `\\begin{tikzpicture}\n${safeCode}\n\\end{tikzpicture}`;

  return (
    <div className="my-4 flex justify-center">
      <TikzJax content={content} onError={reportError} />
    </div>
  );
};
