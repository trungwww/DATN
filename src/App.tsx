import React, { useState, useEffect } from 'react';
import {
  ScreenId,
  QuizSet,
  QuizAttempt,
  QuizAttemptRecord,
  AccountUser,
  DifficultyLevel,
  QuestionType,
  QuizStyle,
  SampleDocument,
  DocumentSource,
  CognitiveLevelDistribution,
  GuestSessionStatus,
} from './types';
import {
  INITIAL_QUIZ_SET,
  INITIAL_QUIZ_ATTEMPT,
  SAMPLE_DOCUMENTS,
} from './data/sampleData';
import {
  getCurrentUserApi,
  getGuestStatusApi,
  getOrCreateGuestToken,
  listQuizAttemptRecordsApi,
  listSavedQuizzesApi,
  logoutAccountApi,
  saveGuestAttemptDraftApi,
  saveGuestQuizDraftApi,
  saveQuizAttemptApi,
  getPublicQuizApi,
  submitPublicQuizAttemptApi,
  saveQuizApi,
  trackVisitorApi,
  getAdminSessionApi,
  logoutAdminApi,
} from './services/api';
import { buildReviewQuizSet } from './utils/quizReview';
import { AuthScreen } from './components/AuthScreen';
import { GuestLoginModal } from './components/GuestLoginModal';
import { Header } from './components/Header';
import { UploadScreen } from './components/UploadScreen';
import { GeneratingScreen } from './components/GeneratingScreen';
import { QuizDetailScreen } from './components/QuizDetailScreen';
import { QuizTakingScreen } from './components/QuizTakingScreen';
import { QuizResultScreen } from './components/QuizResultScreen';
import { QuizReviewScreen } from './components/QuizReviewScreen';
import { QuizEditScreen } from './components/QuizEditScreen';
import { LibraryHistoryScreen } from './components/LibraryHistoryScreen';
import { SampleModal } from './components/SampleModal';
import { Footer } from './components/Footer';
import { PublicQuizCatalogScreen } from './components/PublicQuizCatalogScreen';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';

type LibraryReturnTab = 'quizzes' | 'history';

const getLibraryReturnContext = (): LibraryReturnTab | null => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('from') !== 'library') return null;
  const tab = params.get('tab');
  return tab === 'quizzes' || tab === 'history' ? tab : null;
};

const clearLibraryReturnContextFromUrl = () => {
  const url = new URL(window.location.href);
  if (url.searchParams.get('from') !== 'library') return;
  url.searchParams.delete('from');
  url.searchParams.delete('tab');
  url.searchParams.delete('quizId');
  window.history.replaceState({}, '', url);
};

function getOrCreateVisitorId(): string | null {
  return getOrCreateGuestToken();
}

export default function App() {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return pathname.startsWith('/admin') ? (
    <AdminPortal pathname={pathname} />
  ) : (
    <UserApp />
  );
}

function AdminPortal({ pathname }: { pathname: string }) {
  const [admin, setAdmin] = useState<AccountUser | null>(null);
  const [isChecking, setIsChecking] = useState(pathname !== '/admin/login');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pathname === '/admin/login') {
      setIsChecking(false);
      setError(null);
      return;
    }

    let isCurrent = true;
    setIsChecking(true);
    setError(null);
    void getAdminSessionApi()
      .then((session) => {
        if (!isCurrent) return;
        if (!session) {
          window.location.replace('/admin/login');
          return;
        }
        setAdmin(session);
        if (pathname !== '/admin') window.location.replace('/admin');
      })
      .catch(() => {
        if (isCurrent) window.location.replace('/admin/login');
      })
      .finally(() => {
        if (isCurrent) setIsChecking(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [pathname]);

  const handleAdminLogout = async () => {
    try {
      await logoutAdminApi();
      window.location.replace('/admin/login');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể đăng xuất quản trị.');
    }
  };

  if (pathname === '/admin/login') {
    return (
      <AdminLogin
        onAuthenticated={() => window.location.replace('/admin')}
      />
    );
  }

  if (isChecking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-slate-600">Đang xác minh phiên quản trị...</p>
      </main>
    );
  }

  if (error || !admin) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
        <p role="alert" className="text-sm font-semibold text-rose-700">
          {error || 'Không thể xác minh phiên quản trị.'}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
        >
          Thử lại
        </button>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {error && (
        <p role="alert" className="bg-rose-50 px-4 py-3 text-center text-sm text-rose-800">
          {error}
        </p>
      )}
      <AdminDashboard currentAdminId={admin.id} onLogout={() => void handleAdminLogout()} />
    </div>
  );
}

function UserApp() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('upload');
  const [activeQuizSet, setActiveQuizSet] = useState<QuizSet | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<QuizAttempt>(INITIAL_QUIZ_ATTEMPT);
  const [allQuizzes, setAllQuizzes] = useState<QuizSet[]>([]);
  const [allAttempts, setAllAttempts] = useState<QuizAttemptRecord[]>([]);
  const [allDocuments, setAllDocuments] = useState<(SampleDocument | DocumentSource)[]>(SAMPLE_DOCUMENTS);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<AccountUser | null>(null);
  const [guestAccess, setGuestAccess] = useState(true);
  const [guestQuota, setGuestQuota] = useState<GuestSessionStatus | null>(null);
  const [isGuestLoginModalOpen, setIsGuestLoginModalOpen] = useState(false);
  const [guestLoginModalMessage, setGuestLoginModalMessage] = useState<string>(
    'Đăng nhập để lưu kết quả này vào hồ sơ của bạn. Bài làm của bạn sẽ không bị mất.'
  );
  const [activePublicQuiz, setActivePublicQuiz] = useState(false);
  const [publicQuizLoading, setPublicQuizLoading] = useState(false);
  const [publicQuizError, setPublicQuizError] = useState<string | null>(null);
  const [isPublicSubmitting, setIsPublicSubmitting] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accountDataError, setAccountDataError] = useState<string | null>(null);
  const [attemptSaveError, setAttemptSaveError] = useState<string | null>(null);
  const [unsavedAttempt, setUnsavedAttempt] = useState<{
    attempt: QuizAttempt;
    quizSet: QuizSet;
    attemptType: 'quiz' | 'review';
    sourceAttemptId?: string;
  } | null>(null);
  const [activeAttemptType, setActiveAttemptType] = useState<'quiz' | 'review'>('quiz');
  const [reviewSourceAttemptId, setReviewSourceAttemptId] = useState<string>();
  const [libraryInitialTab, setLibraryInitialTab] = useState<
    'documents' | 'quizzes' | 'history'
  >('documents');
  const [libraryReturnTab, setLibraryReturnTab] = useState<LibraryReturnTab | null>(
    getLibraryReturnContext
  );

  const loadAccountData = async () => {
    const [records, savedQuizzes] = await Promise.all([
      listQuizAttemptRecordsApi(),
      listSavedQuizzesApi(),
    ]);
    setAllAttempts(records);

    const quizzesById = new Map<string, QuizSet>();
    for (const quiz of savedQuizzes) quizzesById.set(quiz.id, quiz);
    for (const record of records) {
      if (record.attemptType === 'quiz') quizzesById.set(record.quizSet.id, record.quizSet);
    }
    setAllQuizzes([...quizzesById.values()]);
    const params = new URLSearchParams(window.location.search);
    const returnTab = getLibraryReturnContext();
    const quizId = params.get('quizId');
    const restoredQuiz = quizId ? quizzesById.get(quizId) : undefined;
    if (returnTab && restoredQuiz) {
      setActiveQuizSet(restoredQuiz);
      setActivePublicQuiz(false);
      setActiveAttemptType('quiz');
      setReviewSourceAttemptId(undefined);
      setLibraryInitialTab(returnTab);
      setLibraryReturnTab(returnTab);
      setCurrentScreen('quiz-detail');
    }
    setAccountDataError(null);
  };

  const setLibraryQuizReturnContext = (tab: LibraryReturnTab, quizId: string) => {
    setLibraryReturnTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('from', 'library');
    url.searchParams.set('tab', tab);
    url.searchParams.set('quizId', quizId);
    window.history.pushState({}, '', url);
  };

  const handleBackFromQuizDetail = () => {
    if (libraryReturnTab) {
      setLibraryInitialTab(libraryReturnTab);
      setCurrentScreen('library-history');
      clearLibraryReturnContextFromUrl();
      setLibraryReturnTab(null);
      return;
    }
    setCurrentScreen('upload');
  };

  const refreshGuestQuota = async () => {
    try {
      const status = await getGuestStatusApi();
      setGuestQuota(status);
    } catch {
      // ignore non-fatal quota fetch errors
    }
  };

  const checkCurrentSession = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setAccountDataError(null);
    try {
      const user = await getCurrentUserApi();
      setCurrentUser(user);
      if (user) {
        setGuestAccess(false);
        try {
          await loadAccountData();
        } catch (error) {
          setAccountDataError(
            error instanceof Error ? error.message : 'Không thể tải dữ liệu tài khoản.'
          );
        }
      } else {
        setAllAttempts([]);
        await refreshGuestQuota();
        setGuestAccess(true);
        setCurrentScreen('upload');
      }
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Không thể xác minh phiên đăng nhập.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    void checkCurrentSession();
  }, []);

  useEffect(() => {
    const visitorId = getOrCreateVisitorId();
    if (!visitorId) return;
    try {
      if (window.sessionStorage.getItem('quizai_visit_tracked') === visitorId) return;
      void trackVisitorApi(visitorId)
        .then(() => window.sessionStorage.setItem('quizai_visit_tracked', visitorId))
        .catch((error) => console.error('[QuizAI][analytics-track-visit] Error:', error));
    } catch (error) {
      console.error('[QuizAI][analytics-session] Error:', error);
    }
  }, []);

  // Generation parameters state
  const [generationConfig, setGenerationConfig] = useState<{
    content: string;
    documentTitle: string;
    numQuestions: number;
    cognitiveDistribution: CognitiveLevelDistribution;
    difficulty: DifficultyLevel;
    questionType: QuestionType;
    quizStyle: QuizStyle;
    scopeChapterTitle?: string;
    strictSourceOnly: boolean;
    subject: string;
    grade: string;
    isPublic: boolean;
  }>({
    content: SAMPLE_DOCUMENTS[0].content,
    documentTitle: SAMPLE_DOCUMENTS[0].fileName,
    numQuestions: 10,
    cognitiveDistribution: {
      recognition: 3,
      comprehension: 3,
      application: 2,
      advancedApplication: 2,
    },
    difficulty: 'medium',
    questionType: 'multiple_choice',
    quizStyle: 'standard',
    strictSourceOnly: true,
    subject: 'Khác',
    grade: 'Chưa phân loại',
    isPublic: false,
  });

  // Handler: Start generation from Upload screen
  const handleStartGenerate = (config: {
    content: string;
    documentTitle: string;
    numQuestions: number;
    cognitiveDistribution: CognitiveLevelDistribution;
    difficulty: DifficultyLevel;
    questionType: QuestionType;
    quizStyle: QuizStyle;
    scopeChapterTitle?: string;
    strictSourceOnly: boolean;
    subject: string;
    grade: string;
    isPublic: boolean;
  }) => {
    setGenerationConfig(config);
    setActivePublicQuiz(false);
    setActiveAttemptType('quiz');
    setReviewSourceAttemptId(undefined);
    setLibraryReturnTab(null);
    clearLibraryReturnContextFromUrl();
    setCurrentScreen('generating');
  };

  // Handler: Complete AI generation with generated QuizSet
  const handleGenerationComplete = async (generatedQuizSet: QuizSet) => {
    const quizWithMetadata: QuizSet = {
      ...generatedQuizSet,
      subject: generatedQuizSet.subject || generationConfig.subject,
      grade: generatedQuizSet.grade || generationConfig.grade,
      isPublic: generatedQuizSet.isPublic ?? generationConfig.isPublic,
    };
    let savedQuiz = quizWithMetadata;
    if (currentUser) {
      try {
        savedQuiz = await saveQuizApi(quizWithMetadata);
      } catch (error) {
        setAccountDataError(
          error instanceof Error ? `Đề được tạo nhưng chưa lưu được: ${error.message}` : 'Đề được tạo nhưng chưa lưu được.'
        );
      }
    } else {
      try {
        savedQuiz = await saveGuestQuizDraftApi(quizWithMetadata);
      } catch (error) {
        // Keep generated quiz in client state, but surface that server save failed
        setAccountDataError(
          error instanceof Error
            ? `Đề được tạo nhưng chưa lưu được lên máy chủ: ${error.message}`
            : 'Đề được tạo nhưng chưa lưu được lên máy chủ.'
        );
      }
      await refreshGuestQuota();
    }
    setActiveQuizSet(savedQuiz);
    setActivePublicQuiz(false);
    setActiveAttemptType('quiz');
    setReviewSourceAttemptId(undefined);
    setLibraryReturnTab(null);
    clearLibraryReturnContextFromUrl();
    setAllQuizzes((prev) => [savedQuiz, ...prev.filter((quiz) => quiz.id !== savedQuiz.id)]);
    setCurrentScreen('quiz-detail');
  };

  const handleAuthenticated = async (user: AccountUser) => {
    setCurrentUser(user);
    setGuestAccess(false);
    setIsGuestLoginModalOpen(false);
    try {
      // Save any pending client-side attempt or quiz not yet merged on server
      if (unsavedAttempt) {
        try {
          await saveAttemptRecord(unsavedAttempt);
        } catch {
          // May already have been merged via guest_token on the server
        }
        setUnsavedAttempt(null);
        setAttemptSaveError(null);
      } else if (activeQuizSet && activeQuizSet.id !== INITIAL_QUIZ_SET.id && !activePublicQuiz) {
        try {
          await saveQuizApi(activeQuizSet);
        } catch {
          // Already merged or belongs to sample bank
        }
      }
      await loadAccountData();
    } catch (error) {
      setAccountDataError(
        error instanceof Error ? error.message : 'Không thể tải dữ liệu tài khoản.'
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAccountApi();
      setCurrentUser(null);
      setGuestAccess(true);
      setActivePublicQuiz(false);
      setAllAttempts([]);
      setAllQuizzes([]);
      setActiveQuizSet(null);
      setActiveAttempt(INITIAL_QUIZ_ATTEMPT);
      setActiveAttemptType('quiz');
      setReviewSourceAttemptId(undefined);
      setUnsavedAttempt(null);
      setAttemptSaveError(null);
      setAccountDataError(null);
      await refreshGuestQuota();
      setCurrentScreen('upload');
    } catch (error) {
      setAccountDataError(error instanceof Error ? error.message : 'Không thể đăng xuất.');
    }
  };

  const handleContinueAsGuest = () => {
    setGuestAccess(true);
    setCurrentScreen('upload');
    window.history.replaceState({}, '', '/');
  };

  const openGuestLoginPrompt = (
    message = 'Đăng nhập để lưu kết quả này vào hồ sơ của bạn. Bài làm của bạn sẽ không bị mất.'
  ) => {
    setGuestLoginModalMessage(message);
    setIsGuestLoginModalOpen(true);
  };

  const handleLogin = () => {
    if (window.location.pathname === '/admin') {
      setGuestAccess(false);
      return;
    }
    openGuestLoginPrompt(
      'Đăng nhập để dùng yêu cầu AI, ngân hàng câu hỏi và lưu hồ sơ không giới hạn. Bài làm hiện tại sẽ không bị mất.'
    );
  };

  const handleStartPublicQuiz = async (quizId: string) => {
    setPublicQuizLoading(true);
    setPublicQuizError(null);
    try {
      const quizSet = await getPublicQuizApi(quizId);
      setActiveQuizSet(quizSet);
      setActivePublicQuiz(true);
      setActiveAttemptType('quiz');
      setReviewSourceAttemptId(undefined);
      setCurrentScreen('quiz-taking');
    } catch (error) {
      setPublicQuizError(error instanceof Error ? error.message : 'Không thể tải đề thi.');
    } finally {
      setPublicQuizLoading(false);
    }
  };

  const rememberAttemptLocally = (record: QuizAttemptRecord) => {
    setActiveAttempt(record.attempt);
    setAllAttempts((previous) => [
      record,
      ...previous.filter((item) => item.attempt.id !== record.attempt.id),
    ]);
    if (record.attemptType === 'quiz') {
      setAllQuizzes((previous) => [
        record.quizSet,
        ...previous.filter((quiz) => quiz.id !== record.quizSet.id),
      ]);
    }
  };

  /** Clone đề công khai vào kho bộ đề cá nhân (id mới để tránh đè đề của người khác). */
  const savePublicQuizIntoPersonalBank = async (quizSet: QuizSet): Promise<QuizSet | null> => {
    if (!currentUser) return null;
    const personalCopy: QuizSet = {
      ...quizSet,
      id: `quiz-from-public-${quizSet.id}-${Date.now()}`,
      isPublic: false,
      isSample: false,
      createdAt: new Date().toISOString(),
      title: quizSet.title.startsWith('[Đã làm] ')
        ? quizSet.title
        : `[Đã làm] ${quizSet.title}`,
    };
    try {
      const saved = await saveQuizApi(personalCopy);
      setAllQuizzes((previous) => [
        saved,
        ...previous.filter((quiz) => quiz.id !== saved.id && quiz.id !== quizSet.id),
      ]);
      return saved;
    } catch (error) {
      console.error('[QuizAI][save-public-into-bank] Error:', error);
      // Vẫn hiện đề trong kho bộ đề từ snapshot lượt làm
      setAllQuizzes((previous) => [
        quizSet,
        ...previous.filter((quiz) => quiz.id !== quizSet.id),
      ]);
      return null;
    }
  };

  const saveAttemptRecord = async (pending: {
    attempt: QuizAttempt;
    quizSet: QuizSet;
    attemptType: 'quiz' | 'review';
    sourceAttemptId?: string;
  }) => {
    const record = await saveQuizAttemptApi(pending);
    rememberAttemptLocally(record);
    setUnsavedAttempt(null);
    setAttemptSaveError(null);
    return record;
  };

  const handleSubmitQuiz = async (attempt: QuizAttempt): Promise<boolean | void> => {
    if (!activeQuizSet || activeQuizSet.questions.length === 0) {
      setCurrentScreen('quiz-detail');
      return false;
    }

    if (activePublicQuiz && activeAttemptType === 'quiz') {
      setIsPublicSubmitting(true);
      setPublicQuizError(null);
      try {
        const record = await submitPublicQuizAttemptApi(
          activeQuizSet.id,
          attempt,
          getOrCreateVisitorId()
        );
        setActiveQuizSet(record.quizSet);
        // Public submit đã ghi vào quizai_attempts khi có user → cập nhật UI ngay
        rememberAttemptLocally(record);

        if (currentUser) {
          await savePublicQuizIntoPersonalBank(record.quizSet);
        } else {
          setUnsavedAttempt({
            attempt: record.attempt,
            quizSet: record.quizSet,
            attemptType: 'quiz',
          });
        }
        setCurrentScreen('quiz-result');
        return true;
      } catch (error) {
        setPublicQuizError(
          error instanceof Error ? error.message : 'Không thể lưu kết quả làm bài.'
        );
        return false;
      } finally {
        setIsPublicSubmitting(false);
      }
    }
    if (activePublicQuiz && !currentUser) {
      setPublicQuizError('Vui lòng đăng nhập để lưu kết quả ôn tập này.');
      return false;
    }

    setActiveAttempt(attempt);
    const pending = {
      attempt,
      quizSet: activeQuizSet,
      attemptType: activeAttemptType,
      sourceAttemptId: activeAttemptType === 'review' ? reviewSourceAttemptId : undefined,
    };

    if (!currentUser) {
      try {
        const tempRecord = await saveGuestAttemptDraftApi({
          attempt,
          quizSet: activeQuizSet,
          attemptType: activeAttemptType,
        });
        rememberAttemptLocally(tempRecord);
        setUnsavedAttempt({ ...pending, attempt: tempRecord.attempt });
      } catch {
        const localRecord: QuizAttemptRecord = {
          attempt,
          quizSet: activeQuizSet,
          attemptType: activeAttemptType,
          sourceAttemptId: pending.sourceAttemptId,
        };
        rememberAttemptLocally(localRecord);
        setUnsavedAttempt(pending);
      }
      setAttemptSaveError(null);
      setCurrentScreen('quiz-result');
      return true;
    }

    try {
      await saveAttemptRecord(pending);
      // Mọi đề vừa làm xong đều có mặt trong kho bộ đề
      setAllQuizzes((previous) => [
        activeQuizSet,
        ...previous.filter((quiz) => quiz.id !== activeQuizSet.id),
      ]);
    } catch (error) {
      const localRecord: QuizAttemptRecord = {
        attempt,
        quizSet: activeQuizSet,
        attemptType: activeAttemptType,
        sourceAttemptId: pending.sourceAttemptId,
      };
      rememberAttemptLocally(localRecord);
      setUnsavedAttempt(pending);
      setAttemptSaveError(
        error instanceof Error ? error.message : 'Không thể lưu kết quả làm bài.'
      );
    }
    setCurrentScreen('quiz-result');
  };

  const handleRetrySavingAttempt = async () => {
    if (!unsavedAttempt) return;
    try {
      await saveAttemptRecord(unsavedAttempt);
    } catch (error) {
      setAttemptSaveError(
        error instanceof Error ? error.message : 'Không thể lưu kết quả làm bài.'
      );
    }
  };

  const handleStartReview = (record: QuizAttemptRecord) => {
    const reviewQuiz = buildReviewQuizSet(record.quizSet, record.attempt);
    if (reviewQuiz.questions.length === 0) return;
    setActiveQuizSet(reviewQuiz);
    setActivePublicQuiz(false);
    setActiveAttemptType('review');
    setReviewSourceAttemptId(record.attempt.id);
    setLibraryReturnTab('history');
    setAttemptSaveError(null);
    setCurrentScreen('quiz-taking');
  };

  const handleBackToHistory = () => {
    setLibraryInitialTab('history');
    setCurrentScreen('library-history');
  };

  // Handler: Save edits to questions
  const handleSaveQuizEdits = (updatedQuiz: QuizSet) => {
    setActiveQuizSet(updatedQuiz);
    setAllQuizzes((prev) =>
      prev.map((q) => (q.id === updatedQuiz.id ? updatedQuiz : q))
    );
    setCurrentScreen('quiz-detail');
  };

  // Handler: Register newly uploaded/parsed document
  const handleRegisterDocument = (doc: DocumentSource | SampleDocument) => {
    setAllDocuments((prev) => {
      const exists = prev.some((d) => d.id === doc.id || d.fileName === doc.fileName);
      if (exists) {
        return prev.map((d) => (d.id === doc.id || d.fileName === doc.fileName ? doc : d));
      }
      return [doc, ...prev];
    });
  };

  // Handler: Delete document from library
  const handleDeleteDocument = (id: string) => {
    setAllDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  // Handler: Select a document from library to build a quiz
  const handleSelectDocumentForQuiz = (doc: SampleDocument | DocumentSource) => {
    const content = 'rawText' in doc ? doc.rawText : doc.content || '';
    setGenerationConfig({
      ...generationConfig,
      content,
      documentTitle: doc.fileName,
      scopeChapterTitle: undefined,
    });
    setCurrentScreen('upload');
  };

  const handleStartWorkspace = () => {
    setCurrentScreen('upload');
    setTimeout(() => {
      const el = document.getElementById('tao-de-workspace');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const openPersonalQuizBank = () => {
    if (!currentUser) {
      openGuestLoginPrompt(
        'Đăng nhập để xem Bộ câu hỏi đã tạo từ tài liệu, AI và ngân hàng câu hỏi.'
      );
      return;
    }
    setLibraryInitialTab('quizzes');
    setCurrentScreen('library-history');
  };

  const handleNavigateScreen = (screen: ScreenId) => {
    if (screen === 'admin-dashboard') {
      window.location.assign('/admin');
      return;
    }
    // Header "Bộ câu hỏi" → kho bộ đề cá nhân (mọi đề đã tạo).
    if (screen === 'quiz-detail') {
      openPersonalQuizBank();
      return;
    }
    if (!currentUser && screen === 'library-history') {
      openGuestLoginPrompt(
        'Đăng nhập để xem Kho tài liệu và lịch sử làm bài đã lưu trong hồ sơ của bạn.'
      );
      return;
    }
    if (!currentUser && screen === 'public-quizzes') {
      openGuestLoginPrompt(
        'Đăng nhập để dùng kho đề thi / ngân hàng câu hỏi. Khách vẫn có thể tải tài liệu và tạo đề từ tài liệu.'
      );
      return;
    }
    if (screen === 'library-history') {
      setLibraryInitialTab('documents');
      // Làm mới kho bộ đề + lịch sử điểm mỗi lần mở kho tài liệu
      if (currentUser) {
        void loadAccountData().catch((error) => {
          setAccountDataError(
            error instanceof Error ? error.message : 'Không thể tải dữ liệu kho tài liệu.'
          );
        });
      }
    }
    setCurrentScreen(screen);
  };

  if (authLoading) {
    return (
      <main className="min-h-screen w-full bg-[#fafbfd] flex items-center justify-center">
        <p className="text-sm font-semibold text-slate-600">Đang kiểm tra phiên đăng nhập...</p>
      </main>
    );
  }

  if (!currentUser && !guestAccess) {
    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        initialError={authError}
        onRetrySession={() => void checkCurrentSession()}
        onBrowsePublicQuizzes={handleContinueAsGuest}
      />
    );
  }

  return (
    <div className="app-shell min-h-screen text-slate-900 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Header with Brand and Simple Menu */}
      <Header
        currentScreen={currentScreen}
        onNavigate={handleNavigateScreen}
        quizTitle={activeQuizSet?.title || ''}
        hasActiveQuiz={!!activeQuizSet}
        onStartWorkspace={handleStartWorkspace}
        currentUser={currentUser}
        onLogout={currentUser ? () => void handleLogout() : undefined}
        onLogin={currentUser ? undefined : handleLogin}
        isPersonalQuizBank={
          currentScreen === 'library-history' && libraryInitialTab === 'quizzes'
        }
      />

      {accountDataError && (
        <div role="alert" className="bg-rose-50 px-4 py-2 text-center text-sm text-rose-800">
          {accountDataError}
        </div>
      )}

      {/* Main View Router */}
      <main className="flex-1 w-full">
        {currentScreen === 'public-quizzes' && (
          <>
            {publicQuizError && (
              <div role="alert" className="mx-auto mt-4 max-w-7xl rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                {publicQuizError}
              </div>
            )}
            {publicQuizLoading ? (
              <p className="py-16 text-center text-sm font-semibold text-slate-600">Đang mở đề thi...</p>
            ) : (
              <PublicQuizCatalogScreen
                onStartQuiz={(quizId) => void handleStartPublicQuiz(quizId)}
                onCreateQuiz={handleStartWorkspace}
                onLogin={currentUser ? undefined : handleLogin}
              />
            )}
          </>
        )}

        {currentScreen === 'upload' && (
          <UploadScreen
            onStartGenerate={handleStartGenerate}
            onSelectRecentQuiz={(quiz) => {
              setActiveQuizSet(quiz);
              setActivePublicQuiz(false);
              setActiveAttemptType('quiz');
              setReviewSourceAttemptId(undefined);
              setLibraryReturnTab(null);
              clearLibraryReturnContextFromUrl();
              setCurrentScreen('quiz-detail');
            }}
            onRegisterDocument={handleRegisterDocument}
            onQuizCreated={(quiz) => {
              void handleGenerationComplete(quiz);
              if (quiz.compiledKnowledgeText && quiz.chapters) {
                handleRegisterDocument({
                  id: quiz.documentId || `doc-ai-${quiz.id}`,
                  title: quiz.title,
                  fileName: quiz.documentName,
                  fileType: 'txt',
                  fileSize: `${Math.max(1, Math.round(quiz.compiledKnowledgeText.length / 1024))} KB`,
                  pageCount: quiz.chapters.length || 1,
                  status: 'READY',
                  rawText: quiz.compiledKnowledgeText,
                  chapters: quiz.chapters,
                  chunks: [],
                  knowledgeUnits: quiz.knowledgeUnits || [],
                });
              }
            }}
            isGuest={!currentUser}
            guestQuota={guestQuota}
            onRequestLogin={handleLogin}
          />
        )}

        {currentScreen === 'generating' && (
          <GeneratingScreen
            documentTitle={generationConfig.documentTitle}
            documentContent={generationConfig.content}
            numQuestions={generationConfig.numQuestions}
            cognitiveDistribution={generationConfig.cognitiveDistribution}
            difficulty={generationConfig.difficulty}
            questionType={generationConfig.questionType}
            quizStyle={generationConfig.quizStyle}
            scopeChapterTitle={generationConfig.scopeChapterTitle}
            strictSourceOnly={generationConfig.strictSourceOnly}
            onComplete={(quiz) => void handleGenerationComplete(quiz)}
            onCancel={() => setCurrentScreen('upload')}
          />
        )}

        {currentScreen === 'quiz-detail' && (
          <QuizDetailScreen
            quizSet={activeQuizSet}
            backLabel={libraryReturnTab ? 'Quay lại kho tài liệu' : undefined}
            onStartQuiz={() => {
              setActivePublicQuiz(false);
              setActiveAttemptType('quiz');
              setReviewSourceAttemptId(undefined);
              setCurrentScreen('quiz-taking');
            }}
            onEditQuestions={() => setCurrentScreen('quiz-edit')}
            onBackToUpload={handleBackFromQuizDetail}
            isGuest={!currentUser}
            onRequestSaveLogin={() =>
              openGuestLoginPrompt(
                'Đăng nhập để lưu bộ đề này vào hồ sơ của bạn. Bài làm của bạn sẽ không bị mất.'
              )
            }
          />
        )}

        {currentScreen === 'quiz-taking' && activeQuizSet && activeQuizSet.questions.length > 0 && (
          <QuizTakingScreen
            quizSet={activeQuizSet}
            onSubmitQuiz={handleSubmitQuiz}
            onExitQuiz={() =>
              activePublicQuiz
                ? setCurrentScreen('public-quizzes')
                : activeAttemptType === 'review'
                ? handleBackToHistory()
                : setCurrentScreen('quiz-detail')
            }
            attemptType={activeAttemptType}
            submitError={publicQuizError}
            isSubmitting={isPublicSubmitting}
          />
        )}

        {currentScreen === 'quiz-result' && activeQuizSet && activeQuizSet.questions.length > 0 && (
          <QuizResultScreen
            attempt={activeAttempt}
            quizSet={activeQuizSet}
            onViewDetailedReview={() => setCurrentScreen('quiz-review')}
            onRetakeQuiz={() => setCurrentScreen('quiz-taking')}
            onBackToHome={() =>
              activePublicQuiz
                ? setCurrentScreen('public-quizzes')
                : libraryReturnTab
                ? handleBackFromQuizDetail()
                : activeAttemptType === 'review'
                ? handleBackToHistory()
                : setCurrentScreen('upload')
            }
            isReviewMode={activeAttemptType === 'review'}
            saveError={attemptSaveError}
            onRetrySave={currentUser && unsavedAttempt ? handleRetrySavingAttempt : undefined}
            isGuest={!currentUser}
            onRequestSaveLogin={() =>
              openGuestLoginPrompt(
                'Đăng nhập để lưu kết quả này vào hồ sơ của bạn. Bài làm của bạn sẽ không bị mất.'
              )
            }
          />
        )}

        {currentScreen === 'quiz-review' && activeQuizSet && activeQuizSet.questions.length > 0 && (
          <QuizReviewScreen
            attempt={activeAttempt}
            quizSet={activeQuizSet}
            onBackToResult={() => setCurrentScreen('quiz-result')}
            onRetakeQuiz={() => setCurrentScreen('quiz-taking')}
            isReviewMode={activeAttemptType === 'review'}
          />
        )}

        {currentScreen === 'quiz-edit' && activeQuizSet && activeQuizSet.questions.length > 0 && (
          <QuizEditScreen
            quizSet={activeQuizSet}
            onSaveQuiz={handleSaveQuizEdits}
            onCancel={() => setCurrentScreen('quiz-detail')}
          />
        )}

        {currentScreen === 'library-history' && currentUser && (
          <LibraryHistoryScreen
            key={`library-${libraryInitialTab}`}
            documents={allDocuments}
            initialTab={libraryInitialTab}
            mode={libraryInitialTab === 'quizzes' ? 'quiz-bank' : 'library'}
            quizList={allQuizzes}
            attemptsHistory={allAttempts}
            onSelectQuiz={(quiz) => {
              setActiveQuizSet(quiz);
              setActivePublicQuiz(false);
              setActiveAttemptType('quiz');
              setReviewSourceAttemptId(undefined);
              setLibraryQuizReturnContext('quizzes', quiz.id);
              setCurrentScreen('quiz-detail');
            }}
            onRetakeQuiz={(quiz) => {
              setActiveQuizSet(quiz);
              setActivePublicQuiz(false);
              setActiveAttempt(INITIAL_QUIZ_ATTEMPT);
              setActiveAttemptType('quiz');
              setReviewSourceAttemptId(undefined);
              setAttemptSaveError(null);
              setLibraryQuizReturnContext('quizzes', quiz.id);
              setCurrentScreen('quiz-taking');
            }}
            onSelectAttempt={(record) => {
              setActiveAttempt(record.attempt);
              setActiveQuizSet(record.quizSet);
              setActiveAttemptType(record.attemptType);
              setReviewSourceAttemptId(record.sourceAttemptId);
              setLibraryReturnTab('history');
              setAttemptSaveError(null);
              setCurrentScreen('quiz-result');
            }}
            onStartReview={handleStartReview}
            onCreateNew={() => setCurrentScreen('upload')}
            onDeleteDocument={handleDeleteDocument}
            onSelectDocumentForQuiz={handleSelectDocumentForQuiz}
          />
        )}
      </main>

      {/* Clean Footer */}
      <Footer
        onNavigate={handleNavigateScreen}
        onStartWorkspace={handleStartWorkspace}
        onOpenSampleModal={() => setIsSampleModalOpen(true)}
        isAuthenticated={!!currentUser}
      />

      {/* Sample Modal for Testing */}
      <SampleModal
        isOpen={isSampleModalOpen}
        onClose={() => setIsSampleModalOpen(false)}
        onSelectDocument={(doc) => {
          setGenerationConfig({
            ...generationConfig,
            content: doc.content,
            documentTitle: doc.fileName,
          });
          setCurrentScreen('upload');
        }}
        onSelectQuiz={(quiz) => {
          setActiveQuizSet(quiz);
          setActivePublicQuiz(false);
          setLibraryReturnTab(null);
          clearLibraryReturnContextFromUrl();
          setCurrentScreen('quiz-detail');
        }}
      />

      {/* Guest Login-to-Save Modal */}
      <GuestLoginModal
        isOpen={isGuestLoginModalOpen}
        onClose={() => setIsGuestLoginModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        message={guestLoginModalMessage}
      />
    </div>
  );
}
