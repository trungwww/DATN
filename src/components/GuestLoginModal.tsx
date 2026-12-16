import React, { useEffect, useState } from 'react';
import { AccountUser, PasswordResetStep } from '../types';
import {
  loginAccountApi,
  registerAccountApi,
  requestPasswordResetApi,
  resetPasswordApi,
  verifyPasswordResetCodeApi,
} from '../services/api';

interface GuestLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: AccountUser) => Promise<void>;
  message?: string;
}

export const GuestLoginModal: React.FC<GuestLoginModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
  message = 'Đăng nhập để lưu kết quả này vào hồ sơ của bạn. Bài làm của bạn sẽ không bị mất.',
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsRegistering(false);
      setForgotMode(false);
      setResetStep('request');
      setResetCode('');
      setNewPassword('');
      setConfirmPassword('');
      setInfoMessage(null);
      setErrorMessage(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const resetForgotState = () => {
    setForgotMode(false);
    setResetStep('request');
    setResetCode('');
    setNewPassword('');
    setConfirmPassword('');
    setInfoMessage(null);
    setErrorMessage(null);
  };

  const openForgotMode = () => {
    setForgotMode(true);
    setIsRegistering(false);
    setResetStep('request');
    setErrorMessage(null);
    setInfoMessage(null);
    setResetCode('');
    setNewPassword('');
    setConfirmPassword('');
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
      onClose();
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
        await requestPasswordResetApi(email);
        setInfoMessage('Mã đã được gửi về email của bạn.');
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
      ? 'Đăng ký để lưu bài làm'
      : 'Đăng nhập để lưu vào hồ sơ';

  const subtitle = forgotMode
    ? resetStep === 'request'
      ? 'Nhập email đã đăng ký để nhận mã xác thực đặt lại mật khẩu.'
      : resetStep === 'verify'
        ? 'Mở email của bạn và nhập mã xác thực 6 số.'
        : 'Mật khẩu mới cần từ 8 đến 128 ký tự.'
    : message;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-indigo-100 bg-white p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <div className="mb-5 flex items-start gap-3 pr-8">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <span className="material-symbols-outlined text-[22px]">
              {forgotMode ? 'lock_reset' : 'lock_open'}
            </span>
          </div>
          <div>
            <h2
              id="guest-login-modal-title"
              className="font-display text-lg font-extrabold text-slate-900"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">{subtitle}</p>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs sm:text-sm text-rose-800"
          >
            {errorMessage}
          </div>
        )}

        {infoMessage && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs sm:text-sm text-emerald-900"
          >
            {infoMessage}
          </div>
        )}

        {forgotMode ? (
          <form onSubmit={handleForgotSubmit} className="space-y-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Email đã đăng ký</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={resetStep !== 'request'}
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
                placeholder="ban@example.com"
              />
            </label>

            {resetStep !== 'request' && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Mã xác thực (6 số)</span>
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
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono tracking-[0.35em] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
                  placeholder="000000"
                />
              </label>
            )}

            {resetStep === 'reset' && (
              <>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">Mật khẩu mới</span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Ít nhất 8 ký tự"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">Xác nhận mật khẩu mới</span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Nhập lại mật khẩu mới"
                  />
                </label>
              </>
            )}

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/20 hover:from-indigo-700 hover:to-violet-700 disabled:cursor-wait disabled:opacity-60"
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
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Quay lại đăng nhập
              </button>
            </div>
          </form>
        ) : (
          <>
            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {isRegistering && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">Tên hiển thị</span>
                  <input
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    maxLength={191}
                    autoComplete="name"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Tên của bạn"
                  />
                </label>
              )}

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="ban@example.com"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Mật khẩu</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  placeholder={isRegistering ? 'Ít nhất 8 ký tự' : 'Nhập mật khẩu'}
                />
              </label>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/20 hover:from-indigo-700 hover:to-violet-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {isSubmitting
                    ? 'Đang xử lý & đồng bộ dữ liệu...'
                    : isRegistering
                      ? 'Đăng ký & Lưu kết quả'
                      : 'Đăng nhập & Lưu kết quả'}
                </button>
                <button
                  type="button"
                  onClick={openForgotMode}
                  className="w-full rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  Quên mật khẩu
                </button>
              </div>
            </form>

            <p className="mt-4 text-center text-xs text-slate-600">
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
                {isRegistering ? 'Đăng nhập ngay' : 'Đăng ký tài khoản mới'}
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
};
