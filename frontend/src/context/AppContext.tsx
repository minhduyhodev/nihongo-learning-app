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
import { api } from '../services/api';
import type { ProgressResponse, SessionResponse } from '../types/api';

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
  refreshProgress: () => Promise<void>;
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  openLessonFlow: (lessonId: string) => void;
  activeTab: PrimaryTab;
  furigana: boolean;
  toggleFurigana: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  todayDate: string;
}

const PREFS_KEY = 'nihonup_prefs_v1';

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
  const initialSession = getStoredSession();
  const initialPrefs = readPrefs();

  const [session, setSession] = useState<SessionResponse | null>(initialSession);
  const [progress, setProgress] = useState<ProgressResponse | null>(null);
  const [route, setRoute] = useState<AppRoute>(() =>
    initialSession ? { screen: 'today' } : { screen: 'onboarding' },
  );
  const [furigana, setFurigana] = useState<boolean>(initialPrefs.furigana);
  const [darkMode, setDarkMode] = useState<boolean>(initialPrefs.darkMode);

  const todayDate = useMemo(() => getTodayIsoVietnam(), []);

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
      const data = await api.getProgress();
      setProgress(data);
    } catch {
      // Keep previous progress if request fails
    }
  }, []);

  useEffect(() => {
    if (session) {
      void refreshProgress();
    }
  }, [session, refreshProgress]);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const openLessonFlow = useCallback(
    (lessonId: string) => {
      if (lessonId.startsWith('kana-')) {
        navigate({ screen: 'kana', lessonId });
      } else {
        navigate({ screen: 'lesson', lessonId });
      }
    },
    [navigate],
  );

  const toggleFurigana = useCallback(() => setFurigana((prev) => !prev), []);
  const toggleDarkMode = useCallback(() => setDarkMode((prev) => !prev), []);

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
      progress,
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
