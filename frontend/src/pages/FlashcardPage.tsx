import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, RotateCw, Volume2 } from 'lucide-react';
import { Mascot } from '../components/Mascot';
import { RubyText } from '../components/RubyText';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { speakJapanese } from '../services/speech';
import type { ReviewDueItem, ReviewRating } from '../types/api';

const RATINGS: Array<{ id: ReviewRating; label: string; hint: string; style: string }> = [
  { id: 'again', label: 'Quên', hint: '10 phút', style: 'bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-200' },
  { id: 'hard', label: 'Khó', hint: '12 giờ', style: 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200' },
  { id: 'good', label: 'Tốt', hint: '1 ngày', style: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200' },
  { id: 'easy', label: 'Dễ', hint: '4 ngày', style: 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-200' },
];

export function FlashcardPage() {
  const { refreshProgress, navigate } = useApp();
  const [cards, setCards] = useState<ReviewDueItem[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const loadDue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getDueReviews();
      setCards(res.items);
      setFlipped(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDue();
  }, [loadDue]);

  const currentCard = cards[0] ?? null;

  async function handleRate(rating: ReviewRating) {
    if (!currentCard || !flipped) return;
    setSubmitting(true);
    try {
      const res = await api.submitReviewAnswer({ id: currentCard.id, rating });
      setReviewedCount((c) => c + 1);
      setLastFeedback(
        `Đã xếp lịch ôn lại thẻ 「${currentCard.japanese}」 lúc ${new Date(res.nextDueAt).toLocaleString('vi-VN')}.`,
      );
      setCards((prev) => prev.slice(1));
      setFlipped(false);
      await refreshProgress();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="surface-card rounded-3xl p-6 text-center text-sm text-muted">Đang tải thẻ Flashcard đến hạn...</div>;
  }

  if (!currentCard) {
    return (
      <div className="surface-card rounded-3xl p-6 space-y-4 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 mx-auto">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-extrabold m-0">Bạn đã ôn xong toàn bộ thẻ đến hạn!</h2>
        <Mascot
          mood="cheer"
          size="sm"
          message={
            reviewedCount > 0
              ? `Tuyệt vời! Bạn vừa hoàn thành ${reviewedCount} thẻ SRS. Học thêm bài mới để mở thêm từ vựng ôn tập nhé.`
              : 'Hiện chưa có thẻ SRS nào đến hạn. Bạn có thể học bài mới hoặc chơi trò chơi ôn từ!'
          }
        />
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => navigate({ screen: 'roadmap' })}
            className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2.5 text-sm cursor-pointer"
          >
            Học bài tiếp theo
          </button>
          <button
            type="button"
            onClick={() => navigate({ screen: 'review', subTab: 'games' })}
            className="rounded-xl surface-subtle font-bold px-4 py-2.5 text-sm cursor-pointer"
          >
            Chơi trò chơi ôn từ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>Còn lại: <strong>{cards.length}</strong> thẻ đến hạn</span>
        <span>Đã ôn phiên này: <strong>{reviewedCount}</strong></span>
      </div>

      {/* Flashcard active-recall surface */}
      <div className="surface-card rounded-3xl p-6 sm:p-8 text-center space-y-5">
        <div className="text-xs font-bold uppercase tracking-wide text-[#E85D4A]">
          {flipped ? 'Đáp án & Cách đọc' : 'Bước 1: Tự nhớ nghĩa trước khi lật thẻ'}
        </div>

        <div className="py-4">
          <div className="text-5xl sm:text-6xl font-bold">
            {flipped ? (
              <RubyText japanese={currentCard.japanese} reading={currentCard.reading} />
            ) : (
              <span lang="ja" className="font-jp">{currentCard.japanese}</span>
            )}
          </div>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => speakJapanese(currentCard.japanese, 0.85)}
              className="surface-subtle rounded-full px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 text-[#E85D4A] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Nghe phát âm</span>
            </button>
          </div>
        </div>

        {!flipped ? (
          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-muted m-0">
              Hãy tự nhẩm cách đọc và nghĩa tiếng Việt trong đầu, sau đó nhấn lật thẻ để kiểm tra.
            </p>
            <button
              id="btn-flip-flashcard"
              type="button"
              onClick={() => setFlipped(true)}
              className="w-full max-w-xs mx-auto rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold py-3.5 px-6 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Hiện đáp án</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5 border-t border-[var(--border-soft)] pt-5">
            <div>
              <div className="text-sm text-muted font-jp">{currentCard.reading}</div>
              <div className="text-2xl font-extrabold text-[#2F855A] dark:text-[#48BB78] mt-1">
                {currentCard.meaningVi}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-muted m-0">
                Bước 2: Bạn nhớ thẻ này ở mức nào? (SRS tự tính lịch ôn)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {RATINGS.map((r) => (
                  <button
                    key={r.id}
                    id={`btn-srs-${r.id}`}
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleRate(r.id)}
                    className={`rounded-2xl py-2.5 px-3 font-bold text-sm transition hover:opacity-90 cursor-pointer ${r.style}`}
                  >
                    <div>{r.label}</div>
                    <div className="text-[11px] font-medium opacity-80">{r.hint}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {lastFeedback && (
        <div role="status" className="surface-subtle rounded-2xl px-4 py-2.5 text-xs text-muted flex items-center gap-2">
          <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{lastFeedback}</span>
        </div>
      )}
    </div>
  );
}
