import React, { useState } from 'react';
import { AccountUser, ScreenId } from '../types';

interface HeaderProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  quizTitle?: string;
  hasActiveQuiz: boolean;
  onStartWorkspace?: () => void;
  currentUser: AccountUser | null;
  onLogout?: () => void;
  onLogin?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  onNavigate,
  onStartWorkspace,
  currentUser,
  onLogout,
  onLogin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const screensList: { id: ScreenId; label: string; icon: string }[] = [
    { id: 'upload', label: '1. Tải tài liệu', icon: 'upload_file' },
    { id: 'generating', label: '2. AI Xử lý', icon: 'smart_toy' },
    { id: 'quiz-detail', label: '3. Bộ câu hỏi', icon: 'quiz' },
    { id: 'quiz-taking', label: '4. Làm bài thi', icon: 'assignment' },
    { id: 'quiz-result', label: '5. Kết quả', icon: 'analytics' },
    { id: 'quiz-review', label: '6. Lời giải', icon: 'fact_check' },
    { id: 'quiz-edit', label: '7. Chỉnh sửa', icon: 'edit_note' },
    { id: 'library-history', label: '8. Kho tài liệu', icon: 'folder_open' },
  ];

  const handleGoHome = () => {
    setMobileMenuOpen(false);
    onNavigate(currentUser ? 'upload' : 'public-quizzes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoWorkspace = () => {
    setMobileMenuOpen(false);
    if (onStartWorkspace) {
      onStartWorkspace();
    } else {
      onNavigate('upload');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-100 bg-white/80 backdrop-blur-md">
      {/* Primary 1-Row Top Bar: Brand — Simple Menu — Primary Action */}
      <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark "quizzAi" */}
        <button
          type="button"
          onClick={handleGoHome}
          id="brand-logo-button"
          className="flex items-center gap-2.5 cursor-pointer group select-none whitespace-nowrap shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <span className="material-symbols-outlined text-[20px]">search</span>
          </span>
          <span className="font-brand font-extrabold text-2xl tracking-tight text-slate-900">
            quizz
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Ai
            </span>
          </span>
        </button>
        {/* Zone 2: Simple single-line menu links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-1.5 text-sm font-medium text-slate-600"
        >
          {currentUser && (
            <>
              <button
                type="button"
                onClick={handleGoHome}
                className={`whitespace-nowrap shrink-0 rounded-xl px-3 py-2 transition-colors cursor-pointer ${
                  currentScreen === 'upload'
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700'
                }`}
              >
                Trang chủ
              </button>
              <button
                type="button"
                onClick={handleGoWorkspace}
                className="whitespace-nowrap shrink-0 rounded-xl px-3 py-2 text-slate-600 hover:bg-violet-50 hover:text-violet-700 transition-colors cursor-pointer"
              >
                Tạo đề ngay
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('quiz-detail');
                }}
                className={`whitespace-nowrap shrink-0 rounded-xl px-3 py-2 transition-colors cursor-pointer ${
                  currentScreen === 'quiz-detail' ||
                  currentScreen === 'quiz-taking' ||
                  currentScreen === 'quiz-result' ||
                  currentScreen === 'quiz-review' ||
                  currentScreen === 'quiz-edit'
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700'
                }`}
              >
                Bộ câu hỏi
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('public-quizzes');
            }}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3 py-2 transition-colors cursor-pointer ${
              currentScreen === 'public-quizzes'
                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700'
            }`}
          >
            Kho đề thi
          </button>
          {currentUser && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('library-history');
              }}
              id="open-history-header-btn"
              className={`whitespace-nowrap shrink-0 rounded-xl px-3 py-2 transition-colors cursor-pointer ${
                currentScreen === 'library-history'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700'
              }`}
            >
              Kho tài liệu
            </button>
          )}
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('admin-dashboard');
              }}
              className={`whitespace-nowrap shrink-0 rounded-xl px-3 py-2 transition-colors cursor-pointer ${
                currentScreen === 'admin-dashboard'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700'
              }`}
            >
              Quản trị
            </button>
          )}
        </nav>

        {/* Zone 3: Single Primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {currentUser && (
            <>
              <span className="hidden xl:block max-w-40 truncate text-xs font-semibold text-slate-600">
                {currentUser.displayName}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="hidden sm:inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-rose-700"
              >
                <span className="material-symbols-outlined text-[17px]">logout</span>
                Đăng xuất
              </button>
            </>
          )}
          <button
            type="button"
            onClick={currentUser ? handleGoWorkspace : onLogin}
            id="create-new-quiz-btn"
            className="px-4 py-2 text-xs sm:text-sm font-bold text-white rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-md shadow-indigo-500/20 hover:shadow-lg hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {currentUser ? 'Bắt đầu ngay' : 'Đăng nhập'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Mở menu điều hướng"
            className="md:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-indigo-100 bg-white/95 px-4 py-3 flex flex-col gap-1 text-sm font-medium text-slate-700">
          {currentUser && (
            <>
              <button
                type="button"
                onClick={handleGoHome}
                className="text-left px-3 py-2.5 rounded-xl hover:bg-slate-50"
              >
                Trang chủ
              </button>
              <button
                type="button"
                onClick={handleGoWorkspace}
                className="text-left px-3 py-2.5 rounded-xl hover:bg-slate-50"
              >
                Tạo đề ngay
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('quiz-detail');
                }}
                className="text-left px-3 py-2.5 rounded-xl hover:bg-slate-50"
              >
                Bộ câu hỏi
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('library-history');
                }}
                className="text-left px-3 py-2.5 rounded-xl hover:bg-slate-50"
              >
                Kho tài liệu
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('public-quizzes');
            }}
            className="text-left px-3 py-2.5 rounded-xl hover:bg-slate-50"
          >
            Kho đề thi
          </button>
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('admin-dashboard');
              }}
              className="text-left px-3 py-2.5 rounded-xl hover:bg-slate-50"
            >
              Quản trị
            </button>
          )}
          {currentUser ? (
            <>
              <div className="px-3 py-2.5 text-xs text-slate-500">
                Đăng nhập: <span className="font-semibold text-slate-700">{currentUser.email}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout?.();
                }}
                className="text-left px-3 py-2.5 rounded-xl text-rose-700 hover:bg-rose-50"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onLogin?.();
              }}
              className="text-left px-3 py-2.5 rounded-xl text-emerald-700 hover:bg-emerald-50"
            >
              Đăng nhập
            </button>
          )}
        </div>
      )}

      {/* Contextual Workflow Bar: shown only when working inside a quiz/library screen */}
      {currentUser && currentScreen !== 'upload' && currentScreen !== 'public-quizzes' && currentScreen !== 'admin-dashboard' && (
        <div className="bg-indigo-50/60 border-t border-indigo-100/80 overflow-x-auto no-scrollbar py-1.5 px-4 sm:px-6">
          <div className="w-full flex items-center gap-1.5 px-2 text-xs min-w-max">
            {screensList.map((screen) => {
              const isActive = currentScreen === screen.id;
              return (
                <button
                  key={screen.id}
                  onClick={() => onNavigate(screen.id)}
                  id={`nav-screen-${screen.id}`}
                  className={`px-2.5 py-1 rounded-lg transition-all font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm font-semibold'
                      : 'text-slate-600 hover:bg-white hover:text-indigo-700'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">{screen.icon}</span>
                  <span>{screen.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
