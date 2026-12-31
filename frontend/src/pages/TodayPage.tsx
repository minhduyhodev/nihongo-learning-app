import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Mascot } from '../components/Mascot';
import { ProvisionalBanner } from '../components/ProvisionalBanner';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import type { TodayPlanItem, TodayResponse } from '../types/api';

const TYPE_META = {
  learn: { label: 'Bài học', icon: BookOpen, badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-200' },
  quiz: { label: 'Quiz 80%', icon: HelpCircle, badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200' },
  review: { label: 'Ôn tập SRS', icon: RotateCcw, badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200' },
};

export function TodayPage() {
  const { session, setSession, progress, totalInitialLessons, todayDate, navigate, openLessonFlow } = useApp();
  const [today, setToday] = useState<TodayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [recalcOpen, setRecalcOpen] = useState(false);
  const [targetMinutes, setTargetMinutes] = useState<number>(session?.minutesPerDay ?? 30);
  const [recalcMessage, setRecalcMessage] = useState<string | null>(null);
  const [recalculating, setRecalculating] = useState(false);

  const loadToday = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getToday(todayDate);
      setToday(data);
    } finally {
      setLoading(false);
    }
  }, [todayDate]);

  useEffect(() => {
    void loadToday();
  }, [loadToday]);

  async function handleRecalculate(e: React.FormEvent) {
    e.preventDefault();
    setRecalculating(true);
    setRecalcMessage(null);
    try {
      const updated = await api.recalculatePlan({
        date: todayDate,
        minutesPerDay: targetMinutes,
      });
      setToday(updated);
      if (session) {
        setSession({ ...session, minutesPerDay: updated.minutes });
      }
      setRecalcMessage(
        `Đã điều chỉnh lại lịch hôm nay (${updated.minutes} phút, chia phiên 15 phút) mà vẫn giữ đầy đủ bài đang học dở — không bỏ sót kiến thức!`,
      );
      setRecalcOpen(false);
    } finally {
      setRecalculating(false);
    }
  }

  function handleOpenItem(item: TodayPlanItem) {
    if (item.status === 'locked') return;
    if (item.type === 'review') {
      if (item.title.includes('lỗi sai')) {
        navigate({ screen: 'review', subTab: 'errors' });
      } else if (item.title.includes('Ôn thẻ') || item.title.includes('Flashcard')) {
        navigate({ screen: 'review', subTab: 'flashcard' });
      } else {
        openLessonFlow(item.lessonId, 'review');
      }
    } else if (item.type === 'quiz') {
      navigate({ screen: 'quiz', lessonId: item.lessonId });
    } else {
      openLessonFlow(item.lessonId);
    }
  }

  const completedCount = today?.items.filter((i) => i.status === 'done').length ?? 0;
  const totalCount = today?.items.length ?? 0;

  return (
    <section aria-labelledby="today-heading" className="space-y-5">
      {/* Greeting + Mascot */}
      <div className="surface-card rounded-3xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-muted m-0">
              Kế hoạch ngày {today?.date ?? todayDate} · Mục tiêu {session?.goal ?? 'N5'}
            </p>
            <h1 id="today-heading" className="text-2xl font-extrabold mt-0.5">
              Hôm nay học gì?
            </h1>
          </div>
          <button
            id="btn-open-recalculate"
            type="button"
            onClick={() => setRecalcOpen((prev) => !prev)}
            className="surface-subtle rounded-xl px-3 py-2 text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Điều chỉnh lịch</span>
          </button>
        </div>

        <Mascot
          mood="study"
          size="sm"
          message={`Mục tiêu hôm nay là ${today?.minutes ?? session?.minutesPerDay ?? 30} phút (${Math.round(
            (today?.minutes ?? session?.minutesPerDay ?? 30) / 15,
          )} phiên 15 phút). Hoàn thành từng phiên nhỏ thật đều nhé!`}
        />

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <div className="surface-subtle rounded-2xl p-3">
            <div className="text-xs text-muted">Phiên hôm nay</div>
            <div className="text-lg font-extrabold mt-0.5">
              {completedCount}/{totalCount}
            </div>
          </div>
          <div className="surface-subtle rounded-2xl p-3">
            <div className="text-xs text-muted">Bài đã đạt</div>
            <div className="text-lg font-extrabold mt-0.5">
              {progress?.completedLessonIds.length ?? 0}/{totalInitialLessons}
            </div>
          </div>
          <div className="surface-subtle rounded-2xl p-3">
            <div className="text-xs text-muted">Thẻ SRS đến hạn</div>
            <div className="text-lg font-extrabold mt-0.5">
              {progress?.dueReviewCount ?? 0}
            </div>
          </div>
        </div>
      </div>

      {/* Plan recalculation drawer */}
      {recalcOpen && (
        <form onSubmit={handleRecalculate} className="surface-card rounded-3xl p-5 space-y-3 border-[#E85D4A]/40">
          <h2 className="text-base font-bold m-0">Điều chỉnh khi bận hoặc nghỉ bù</h2>
          <p className="text-xs text-muted m-0">
            Nếu bạn bận học/làm hoặc lỡ nghỉ vài ngày, chọn thời lượng phù hợp hôm nay. Hệ thống sẽ dồn lịch thông minh mà không bỏ qua bài chưa đạt.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[30, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTargetMinutes(m)}
                aria-pressed={targetMinutes === m}
                className={`rounded-xl py-2.5 text-sm font-bold border cursor-pointer ${
                  targetMinutes === m
                    ? 'border-[#E85D4A] bg-[#E85D4A] text-white'
                    : 'border-[var(--border-soft)]'
                }`}
              >
                {m} phút
              </button>
            ))}
          </div>
          <button
            id="btn-confirm-recalculate"
            type="submit"
            disabled={recalculating}
            className="w-full rounded-xl bg-[#2F855A] hover:bg-[#276749] text-white font-bold py-2.5 text-sm cursor-pointer"
          >
            {recalculating ? 'Đang sắp xếp lại...' : 'Cập nhật lịch hôm nay'}
          </button>
        </form>
      )}

      {recalcMessage && (
        <div role="status" className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 px-4 py-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
          {recalcMessage}
        </div>
      )}

      {/* Session list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold m-0">Các phiên 15 phút hôm nay</h2>
          <button
            type="button"
            onClick={() => navigate({ screen: 'roadmap' })}
            className="text-xs font-bold text-[#E85D4A] hover:underline cursor-pointer"
          >
            Xem toàn bộ lộ trình →
          </button>
        </div>

        {loading ? (
          <div className="surface-card rounded-2xl p-6 text-center text-sm text-muted">
            Đang tải kế hoạch học...
          </div>
        ) : (
          <ul className="space-y-3 m-0 p-0 list-none">
            {today?.items.map((item, idx) => {
              const meta = TYPE_META[item.type];
              const Icon = meta.icon;
              const isLocked = item.status === 'locked';
              const isDone = item.status === 'done';

              return (
                <li key={`${item.lessonId}-${item.type}-${idx}`}>
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleOpenItem(item)}
                    className={`w-full text-left surface-card rounded-2xl p-4 flex items-center justify-between gap-3 transition ${
                      isLocked
                        ? 'opacity-60 cursor-not-allowed'
                        : 'hover:border-[#E85D4A] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl ${
                          isDone
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                            : isLocked
                              ? 'surface-subtle text-muted'
                              : 'bg-[#E85D4A]/15 text-[#E85D4A]'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                        ) : isLocked ? (
                          <Lock className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${meta.badge}`}>
                            {meta.label}
                          </span>
                          <span className="text-xs text-muted inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {item.minutes} phút
                          </span>
                        </div>
                        <div className="font-bold text-sm sm:text-base mt-1 truncate">
                          {item.title}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-xl ${
                        isDone
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                          : isLocked
                            ? 'surface-subtle text-muted'
                            : 'bg-[#E85D4A] text-white'
                      }`}
                    >
                      {isDone ? 'Xong' : isLocked ? 'Đang khóa' : 'Học'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Quick shortcut strip */}
      <div className="grid grid-cols-2 gap-3">
        <button
          id="btn-today-quick-games"
          type="button"
          onClick={() => navigate({ screen: 'review', subTab: 'games' })}
          className="surface-card rounded-2xl p-4 text-left hover:border-[#E85D4A] transition cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-[#D97706] mb-1.5" aria-hidden="true" />
          <div className="font-bold text-sm">Trò chơi ôn từ</div>
          <div className="text-xs text-muted mt-0.5">Ghép thẻ, bắn Kana, xếp câu</div>
        </button>
        <button
          id="btn-today-quick-errors"
          type="button"
          onClick={() => navigate({ screen: 'review', subTab: 'errors' })}
          className="surface-card rounded-2xl p-4 text-left hover:border-[#E85D4A] transition cursor-pointer"
        >
          <RotateCcw className="w-5 h-5 text-[#2F855A] mb-1.5" aria-hidden="true" />
          <div className="font-bold text-sm">Sổ lỗi sai tự động</div>
          <div className="text-xs text-muted mt-0.5">Ôn câu sai trộn cũ & mới</div>
        </button>
      </div>

      <ProvisionalBanner compact />
    </section>
  );
}
