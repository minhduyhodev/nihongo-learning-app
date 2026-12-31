import type { ReactNode } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  FileCheck2,
  Flame,
  Moon,
  RotateCcw,
  Sun,
  User,
} from 'lucide-react';
import { useApp, type PrimaryTab } from '../context/AppContext';

interface LayoutProps {
  children: ReactNode;
}

interface NavItem {
  id: PrimaryTab;
  label: string;
  icon: typeof CalendarCheck;
  onClickRoute: () => void;
}

export function Layout({ children }: LayoutProps) {
  const {
    activeTab,
    navigate,
    furigana,
    toggleFurigana,
    darkMode,
    toggleDarkMode,
    progress,
    route,
  } = useApp();

  const hideChrome = route.screen === 'onboarding' || route.screen === 'placement';

  const navItems: NavItem[] = [
    {
      id: 'today',
      label: 'Hôm nay',
      icon: CalendarCheck,
      onClickRoute: () => navigate({ screen: 'today' }),
    },
    {
      id: 'roadmap',
      label: 'Lộ trình',
      icon: BookOpen,
      onClickRoute: () => navigate({ screen: 'roadmap' }),
    },
    {
      id: 'review',
      label: 'Ôn tập',
      icon: RotateCcw,
      onClickRoute: () => navigate({ screen: 'review', subTab: 'flashcard' }),
    },
    {
      id: 'exam',
      label: 'Luyện thi',
      icon: FileCheck2,
      onClickRoute: () => navigate({ screen: 'exam' }),
    },
    {
      id: 'profile',
      label: 'Cá nhân',
      icon: User,
      onClickRoute: () => navigate({ screen: 'profile' }),
    },
  ];

  if (hideChrome) {
    return (
      <div className="min-h-dvh flex flex-col">
        <header className="w-full max-w-2xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#E85D4A] text-white font-bold text-lg font-jp">
              あ
            </span>
            <span className="font-extrabold text-lg tracking-tight">NihonUp</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="btn-toggle-furigana-header"
              type="button"
              aria-pressed={furigana}
              onClick={toggleFurigana}
              className="surface-card rounded-full px-3 py-1.5 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
            >
              Furigana: {furigana ? 'Bật' : 'Tắt'}
            </button>
            <button
              id="btn-toggle-darkmode-header"
              type="button"
              aria-pressed={darkMode}
              aria-label={darkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              onClick={toggleDarkMode}
              className="surface-card rounded-full p-2 hover:opacity-90 transition cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>
        <main className="flex-1 w-full max-w-2xl mx-auto px-4 pb-10 pt-2">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside
        aria-label="Điều hướng chính"
        className="hidden md:flex md:flex-col md:w-60 md:shrink-0 surface-card border-r border-t-0 border-b-0 border-l-0 p-4 sticky top-0 h-dvh justify-between"
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => navigate({ screen: 'today' })}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#E85D4A] text-white font-bold text-xl font-jp">
              あ
            </span>
            <div>
              <div className="font-extrabold text-lg leading-tight">NihonUp</div>
              <div className="text-xs text-muted">Zero → JLPT N3</div>
            </div>
          </button>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-desktop-${item.id}`}
                  type="button"
                  onClick={item.onClickRoute}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#E85D4A] text-white shadow-xs'
                      : 'hover:bg-[var(--surface-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            id="nav-desktop-achievements"
            type="button"
            onClick={() => navigate({ screen: 'achievements' })}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              route.screen === 'achievements'
                ? 'bg-[#2F855A] text-white'
                : 'surface-subtle hover:opacity-90'
            }`}
          >
            <Award className="w-5 h-5" aria-hidden="true" />
            <span>Thành tích & Bản đồ</span>
          </button>
        </div>

        <div className="space-y-2 pt-4 border-t border-[var(--border-soft)]">
          <button
            type="button"
            aria-pressed={furigana}
            onClick={toggleFurigana}
            className="w-full surface-subtle rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>Phiên âm Furigana</span>
            <span className={furigana ? 'text-[#2F855A] dark:text-[#48BB78]' : 'text-muted'}>
              {furigana ? 'Bật' : 'Tắt'}
            </span>
          </button>
          <button
            type="button"
            aria-pressed={darkMode}
            onClick={toggleDarkMode}
            className="w-full surface-subtle rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>Chế độ tối</span>
            <span className="inline-flex items-center gap-1">
              {darkMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {darkMode ? 'Bật' : 'Tắt'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (compact on mobile, helpful status controls everywhere) */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-[var(--surface-bg)]/90 border-b border-[var(--border-soft)] px-4 py-2.5">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:hidden">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E85D4A] text-white font-bold text-base font-jp">
                あ
              </span>
              <span className="font-extrabold text-base tracking-tight">NihonUp</span>
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs font-medium text-muted">
              <span>Phạm vi bản đầu: Nhập môn Kana + 5 bài N5</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-streak-achievements"
                type="button"
                onClick={() => navigate({ screen: 'achievements' })}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 cursor-pointer"
                title="Xem thành tích và bản đồ Nhật Bản"
              >
                <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" aria-hidden="true" />
                <span>{progress?.streakDays ?? 1} ngày</span>
              </button>

              <button
                id="btn-toggle-furigana"
                type="button"
                aria-pressed={furigana}
                onClick={toggleFurigana}
                className="surface-card rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer"
              >
                ふり: {furigana ? 'Bật' : 'Tắt'}
              </button>

              <button
                id="btn-toggle-darkmode"
                type="button"
                aria-pressed={darkMode}
                aria-label={darkMode ? 'Tắt chế độ tối' : 'Bật chế độ tối'}
                onClick={toggleDarkMode}
                className="surface-card rounded-full p-1.5 cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable main content */}
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 pt-4 pb-24 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation bar — exact 5 labels from docs/design/SCREENS.md */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 surface-card border-t border-l-0 border-r-0 border-b-0 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <ul className="grid grid-cols-5 gap-0.5 max-w-lg mx-auto m-0 p-0 list-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  id={`nav-mobile-${item.id}`}
                  type="button"
                  onClick={item.onClickRoute}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                    isActive
                      ? 'text-[#E85D4A] dark:text-[#F27462]'
                      : 'text-muted hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
