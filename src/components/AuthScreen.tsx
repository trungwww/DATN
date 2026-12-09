import React, { useState } from 'react';
import { AccountUser, PasswordResetStep } from '../types';
import {
  loginAccountApi,
  registerAccountApi,
  requestPasswordResetApi,
  resetPasswordApi,
  verifyPasswordResetCodeApi,
} from '../services/api';

interface AuthScreenProps {
  onAuthenticated: (user: AccountUser) => Promise<void>;
  initialError?: string | null;
  onRetrySession?: () => void;
  onBrowsePublicQuizzes?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onAuthenticated,
  initialError,
  onRetrySession,
  onBrowsePublicQuizzes,
}) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetStep, setResetStep] = useState<PasswordResetStep>('request');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForgotState = () => {
    setForgotMode(false);
    setResetStep('request');
    setResetCode('');
    setNewPassword('');
    setConfirmPassword('');
    setDevCodeHint(null);
    setInfoMessage(null);
    setErrorMessage(null);
  };

  const handleAuthSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setIsSubmitting(true);
    try {
      const user = isRegistering
        ? await registerAccountApi(email, password, displayName)
        : await loginAccountApi(email, password);
      await onAuthenticated(user);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể xác thực tài khoản lúc này.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setIsSubmitting(true);
    try {
      if (resetStep === 'request') {
        const result = await requestPasswordResetApi(email);
        setDevCodeHint(result.devCode || null);
        setInfoMessage(
          result.devCode
            ? `Đã tạo mã xác thực (SMTP chưa cấu hình — dùng mã hiển thị bên dưới). Mã hết hạn sau ${result.expiresInMinutes} phút.`
            : `Đã gửi mã xác thực tới email của bạn. Mã hết hạn sau ${result.expiresInMinutes} phút.`
        );
        setResetStep('verify');
      } else if (resetStep === 'verify') {
        await verifyPasswordResetCodeApi(email, resetCode);
        setInfoMessage('Mã hợp lệ. Hãy đặt mật khẩu mới.');
        setResetStep('reset');
      } else {
        if (newPassword !== confirmPassword) {
          throw new Error('Mật khẩu xác nhận không khớp.');
        }
        await resetPasswordApi(email, resetCode, newPassword);
        setInfoMessage('Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.');
        setPassword('');
        resetForgotState();
        setIsRegistering(false);
        setInfoMessage('Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể hoàn tất đặt lại mật khẩu.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = forgotMode
    ? resetStep === 'request'
      ? 'Quên mật khẩu'
      : resetStep === 'verify'
        ? 'Nhập mã xác thực'
        : 'Đặt mật khẩu mới'
    : isRegistering
      ? 'Tạo tài khoản QuizAI'
      : 'Đăng nhập QuizAI';

  const subtitle = forgotMode
    ? resetStep === 'request'
      ? 'Nhập email đã đăng ký để nhận mã xác thực đặt lại mật khẩu.'
      : resetStep === 'verify'
        ? 'Kiểm tra hộp thư (hoặc mã dev) và nhập mã 6 số.'
        : 'Mật khẩu mới cần từ 8 đến 128 ký tự.'
    : 'Lịch sử làm bài và ôn tập được lưu riêng cho tài khoản của bạn.';

  return (
    <main className="app-shell min-h-screen w-full px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-indigo-100 bg-white/95 p-7 sm:p-9 shadow-xl shadow-indigo-900/10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
            <span className="material-symbols-outlined">
              {forgotMode ? 'lock_reset' : 'school'}
            </span>
          </div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
        </div>

        {(errorMessage || initialError) && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            <p>{errorMessage || initialError}</p>
            {initialError && onRetrySession && !forgotMode && (
              <button
                type="button"
                onClick={onRetrySession}
                className="mt-2 font-bold underline"
              >
                Thử kiểm tra lại
              </button>
            )}
          </div>
        )}

        {infoMessage && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
          >
            {infoMessage}
          </div>
        )}

        {devCodeHint && forgotMode && resetStep !== 'request' && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <span className="font-semibold">Mã dev (SMTP chưa bật): </span>
            <span className="font-mono tracking-widest">{devCodeHint}</span>
          </div>
        )}

        {forgotMode ? (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-slate-700">Email đã đăng ký</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={resetStep !== 'request'}
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
                placeholder="ban@example.com"
              />
            </label>

            {resetStep !== 'request' && (
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-slate-700">Mã xác thực (6 số)</span>
                <input
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  value={resetCode}
                  onChange={(event) =>
                    setResetCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  required
                  disabled={resetStep === 'reset'}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm font-mono tracking-[0.35em] outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
                  placeholder="000000"
                />
              </label>
            )}

            {resetStep === 'reset' && (
              <>
                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-slate-700">Mật khẩu mới</span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Ít nhất 8 ký tự"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-semibold text-slate-700">Xác nhận mật khẩu mới</span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Nhập lại mật khẩu mới"
                  />
                </label>
              </>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition hover:from-indigo-700 hover:to-violet-700 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting
                ? 'Đang xử lý...'
                : resetStep === 'request'
                  ? 'Gửi mã xác thực'
                  : resetStep === 'verify'
                    ? 'Xác minh mã'
                    : 'Lưu mật khẩu mới'}
            </button>

            <button
              type="button"
              onClick={resetForgotState}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Quay lại đăng nhập
            </button>
          </form>
        ) : (
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {isRegistering && (
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-slate-700">Tên hiển thị</span>
                <input
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  maxLength={191}
                  autoComplete="name"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="Tên của bạn"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-slate-700">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                placeholder="ban@example.com"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-slate-700">Mật khẩu</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
                maxLength={128}
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                placeholder={isRegistering ? 'Ít nhất 8 ký tự' : 'Nhập mật khẩu'}
              />
            </label>

            {!isRegistering && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setResetStep('request');
                    setErrorMessage(null);
                    setInfoMessage(null);
                    setDevCodeHint(null);
                  }}
                  className="text-sm font-semibold text-indigo-700 hover:text-violet-700"
                >
                  Quên mật khẩu?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition hover:from-indigo-700 hover:to-violet-700 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting
                ? 'Đang xử lý...'
                : isRegistering
                  ? 'Tạo tài khoản'
                  : 'Đăng nhập'}
            </button>
          </form>
        )}

        {!forgotMode && (
          <p className="mt-6 text-center text-sm text-slate-600">
            {isRegistering ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
            <button
              type="button"
              onClick={() => {
                setIsRegistering((value) => !value);
                setErrorMessage(null);
                setInfoMessage(null);
              }}
              className="font-bold text-indigo-700 hover:text-violet-700"
            >
              {isRegistering ? 'Đăng nhập' : 'Đăng ký'}
            </button>
          </p>
        )}

        {onBrowsePublicQuizzes && !forgotMode && (
          <button
            type="button"
            onClick={onBrowsePublicQuizzes}
            className="mt-4 w-full rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-800 hover:bg-indigo-100"
          >
            Tiếp tục với tư cách khách (chỉ tải tài liệu)
          </button>
        )}
      </div>
    </main>
  );
};
