import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getStoredSession } from '../mocks/mockApi';
import { api, ApiError, isMockMode } from '../services/api';
import type { LessonSummary, LessonType, ProgressResponse, SessionResponse } from '../types/api';

export type ReviewSubTab = 'flashcard' | 'errors' | 'games';

export type AppRoute =
  | { screen: 'onboarding' }
  | { screen: 'placement' }
  | { screen: 'today' }
  | { screen: 'roadmap' }
  | { screen: 'kana'; lessonId: string }
  | { screen: 'lesson'; lessonId: string }
  | { screen: 'skills'; lessonId: string }
  | { screen: 'quiz'; lessonId: string }
  | { screen: 'review'; subTab: ReviewSubTab }
  | { screen: 'exam' }
  | { screen: 'achievements' }
  | { screen: 'profile' };

export type PrimaryTab = 'today' | 'roadmap' | 'review' | 'exam' | 'profile';

interface AppContextValue {
  session: SessionResponse | null;
  setSession: (session: SessionResponse | null) => void;
  progress: ProgressResponse | null;
  lessonsIndex: LessonSummary[];
  totalInitialLessons: number;
  refreshProgress: () => Promise<void>;
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  openLessonFlow: (lessonId: string, lessonType?: LessonType) => void;
  activeTab: PrimaryTab;
  furigana: boolean;
  toggleFurigana: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  todayDate: string;
}

const PREFS_KEY = 'nihonup_prefs_v1';
const LIVE_SESSION_KEY = 'nihonup_session_meta_v1';

interface StoredPrefs {
  furigana: boolean;
  darkMode: boolean;
}

function readPrefs(): StoredPrefs {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { furigana: true, darkMode: false };
  }
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { furigana: true, darkMode: false };
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return {
      furigana: parsed.furigana ?? true,
      darkMode: parsed.darkMode ?? false,
    };
  } catch {
    return { furigana: true, darkMode: false };
  }
}

function readCachedSessionMeta(): SessionResponse | null {
  if (isMockMode()) return getStoredSession();
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(LIVE_SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionResponse) : null;
  } catch {
    return null;
  }
}

function saveCachedSessionMeta(session: SessionResponse | null) {
  if (isMockMode()) return;
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    if (session) {
      window.localStorage.setItem(LIVE_SESSION_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(LIVE_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function getTodayIsoVietnam(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const initialSession = readCachedSessionMeta();
  const initialPrefs = readPrefs();

  const [session, setSessionState] = useState<SessionResponse | null>(initialSession);
  const [progress, setProgress] = useState<ProgressResponse | null>(null);
  const [lessonsIndex, setLessonsIndex] = useState<LessonSummary[]>([]);
  const [route, setRoute] = useState<AppRoute>(() =>
    initialSession ? { screen: 'today' } : { screen: 'onboarding' },
  );
  const [furigana, setFurigana] = useState<boolean>(initialPrefs.furigana);
  const [darkMode, setDarkMode] = useState<boolean>(initialPrefs.darkMode);

  const todayDate = useMemo(() => getTodayIsoVietnam(), []);

  const setSession = useCallback((next: SessionResponse | null) => {
    setSessionState(next);
    saveCachedSessionMeta(next);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', darkMode);
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify({ furigana, darkMode }));
      } catch {
        // Ignore storage errors
      }
    }
  }, [furigana, darkMode]);

  const refreshProgress = useCallback(async () => {
    try {
      const [progData, lessonsData] = await Promise.all([api.getProgress(), api.getLessons()]);
      setProgress(progData);
      setLessonsIndex(lessonsData.items);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setSession(null);
        setProgress(null);
        setRoute({ screen: 'onboarding' });
      }
    }
  }, [setSession]);

  // Verify live cookie session on mount or refresh progress when session exists
  useEffect(() => {
    if (session) {
      void refreshProgress();
    } else if (!isMockMode()) {
      // Check if browser already holds an active HttpOnly cookie session
      api
        .getProgress()
        .then(async (prog) => {
          setProgress(prog);
          const lessonsData = await api.getLessons();
          setLessonsIndex(lessonsData.items);
          setRoute((curr) => (curr.screen === 'onboarding' ? { screen: 'today' } : curr));
        })
        .catch(() => {
          // Expected 401 when no cookie yet; stay on onboarding
        });
    }
  }, [session, refreshProgress]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const openLessonFlow = useCallback(
    (lessonId: string, lessonType?: LessonType) => {
      const matched = lessonsIndex.find((l) => l.id === lessonId);
      const resolvedType = lessonType ?? matched?.type;
      const isKana =
        resolvedType === 'kana' ||
        lessonId.startsWith('kana-') ||
        ['hiragana', 'katakana', 'dakuten', 'yoon', 'sokuon', 'choon'].includes(lessonId);

      if (isKana) {
        navigate({ screen: 'kana', lessonId });
      } else {
        navigate({ screen: 'lesson', lessonId });
      }
    },
    [lessonsIndex, navigate],
  );

  const toggleFurigana = useCallback(() => setFurigana((prev) => !prev), []);
  const toggleDarkMode = useCallback(() => setDarkMode((prev) => !prev), []);

  const totalInitialLessons = useMemo(() => {
    const initial = lessonsIndex.filter((l) => l.level === 'starter' || l.level === 'N5');
    return initial.length > 0 ? initial.length : 12;
  }, [lessonsIndex]);

  const activeTab: PrimaryTab = useMemo(() => {
    switch (route.screen) {
      case 'today':
      case 'onboarding':
      case 'placement':
        return 'today';
      case 'roadmap':
      case 'kana':
      case 'lesson':
      case 'skills':
      case 'quiz':
        return 'roadmap';
      case 'review':
        return 'review';
      case 'exam':
        return 'exam';
      case 'achievements':
      case 'profile':
        return 'profile';
    }
  }, [route.screen]);

  const value = useMemo<AppContextValue>(
    () => ({
      session,
      setSession,
      progress,
      lessonsIndex,
      totalInitialLessons,
      refreshProgress,
      route,
      navigate,
      openLessonFlow,
      activeTab,
      furigana,
      toggleFurigana,
      darkMode,
      toggleDarkMode,
      todayDate,
    }),
    [
      session,
      setSession,
      progress,
      lessonsIndex,
      totalInitialLessons,
      refreshProgress,
      route,
      navigate,
      openLessonFlow,
      activeTab,
      furigana,
      toggleFurigana,
      darkMode,
      toggleDarkMode,
      todayDate,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
