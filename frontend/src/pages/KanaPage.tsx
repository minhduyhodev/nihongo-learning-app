import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, HelpCircle, PenTool, Sparkles, Volume2 } from 'lucide-react';
import { ProvisionalBanner } from '../components/ProvisionalBanner';
import { WritingCanvas } from '../components/WritingCanvas';
import { useApp } from '../context/AppContext';
import { api, ApiError } from '../services/api';
import { speakJapanese } from '../services/speech';
import type { LessonDetail, LessonItem } from '../types/api';

interface KanaPageProps {
  lessonId: string;
}

export function KanaPage({ lessonId }: KanaPageProps) {
  const { navigate } = useApp();
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [selectedItem, setSelectedItem] = useState<LessonItem | null>(null);
  const [mode, setMode] = useState<'chart' | 'drill' | 'write'>('chart');
  const [drillIndex, setDrillIndex] = useState(0);
  const [drillFeedback, setDrillFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getLessonDetail(lessonId)
      .then((detail) => {
        if (!active) return;
        setLesson(detail);
        const first = detail.sections[0]?.items[0] ?? null;
        setSelectedItem(first);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : 'Không thể tải bài học Kana.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lessonId]);

  const items = useMemo(() => lesson?.sections[0]?.items ?? [], [lesson]);

  const drillTarget = items.length > 0 ? items[drillIndex % items.length] : null;
  const drillOptions = useMemo(() => {
    if (!drillTarget || items.length < 4) return items;
    const picked = new Set<LessonItem>([drillTarget]);
    let cursor = (drillIndex * 7 + 3) % items.length;
    while (picked.size < 4) {
      picked.add(items[cursor]);
      cursor = (cursor + 5) % items.length;
    }
    return Array.from(picked).sort((a, b) => a.reading.localeCompare(b.reading));
  }, [drillTarget, drillIndex, items]);

  function handleSelectChar(item: LessonItem) {
    setSelectedItem(item);
    speakJapanese(item.japanese.split('/')[0].trim(), 0.9);
  }

  function handleDrillAnswer(opt: LessonItem) {
    if (!drillTarget) return;
    if (opt.id === drillTarget.id) {
      setDrillFeedback('correct');
      speakJapanese(drillTarget.japanese.split('/')[0].trim(), 0.9);
    } else {
      setDrillFeedback('wrong');
    }
  }

  if (loading) {
    return <div className="surface-card rounded-3xl p-6 text-center text-sm text-muted">Đang tải bảng Kana...</div>;
  }

  if (error || !lesson) {
    return (
      <div className="surface-card rounded-3xl p-6 space-y-3">
        <p className="text-sm text-red-600 dark:text-red-300 m-0">{error ?? 'Không tìm thấy dữ liệu.'}</p>
        <button
          type="button"
          onClick={() => navigate({ screen: 'roadmap' })}
          className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2 text-sm cursor-pointer"
        >
          Quay lại Lộ trình
        </button>
      </div>
    );
  }

  return (
    <section aria-labelledby="kana-heading" className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate({ screen: 'roadmap' })}
          className="surface-subtle rounded-xl px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Lộ trình</span>
        </button>
        <div className="flex items-center gap-2">
          {lesson.sections.some((s) =>
            ['listening', 'reading', 'speaking', 'writing'].includes(s.type),
          ) && (
            <button
              type="button"
              onClick={() => navigate({ screen: 'skills', lessonId })}
              className="surface-card border-[#2F855A] text-[#2F855A] dark:text-[#48BB78] rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              4 Kỹ năng
            </button>
          )}
          <button
            id="btn-kana-to-quiz"
            type="button"
            onClick={() => navigate({ screen: 'quiz', lessonId })}
            className="rounded-xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Quiz mở khóa (≥80%)</span>
          </button>
        </div>
      </div>

      <div className="surface-card rounded-3xl p-5 space-y-3">
        <h1 id="kana-heading" className="text-xl sm:text-2xl font-extrabold m-0">
          {lesson.title}
        </h1>
        <ul className="space-y-1 text-xs sm:text-sm text-muted pl-4 m-0">
          {lesson.objectives.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>

        {/* Mode switch */}
        <div role="tablist" aria-label="Chế độ học Kana" className="grid grid-cols-3 gap-2 pt-2">
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'chart'}
            onClick={() => setMode('chart')}
            className={`rounded-xl py-2 text-xs sm:text-sm font-bold cursor-pointer ${
              mode === 'chart' ? 'bg-[#E85D4A] text-white' : 'surface-subtle'
            }`}
          >
            Bảng chữ ({items.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'drill'}
            onClick={() => {
              setMode('drill');
              setDrillFeedback(null);
            }}
            className={`rounded-xl py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
              mode === 'drill' ? 'bg-[#E85D4A] text-white' : 'surface-subtle'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nhận diện</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'write'}
            onClick={() => setMode('write')}
            className={`rounded-xl py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
              mode === 'write' ? 'bg-[#E85D4A] text-white' : 'surface-subtle'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tập viết</span>
          </button>
        </div>
      </div>

      {/* Selected character spotlight */}
      {selectedItem && mode !== 'drill' && (
        <div className="surface-card rounded-3xl p-5 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                lang="ja"
                className="font-jp text-5xl sm:text-6xl font-bold w-20 h-20 rounded-2xl surface-subtle flex items-center justify-center shrink-0"
              >
                {selectedItem.japanese.slice(0, 3)}
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#E85D4A]">{selectedItem.reading}</div>
                <div className="text-sm font-semibold mt-0.5">{selectedItem.meaningVi}</div>
                {selectedItem.exampleJa && (
                  <div className="text-xs text-muted mt-1">
                    Ví dụ: <span lang="ja" className="font-jp font-bold text-[var(--text-primary)]">{selectedItem.exampleJa}</span> ({selectedItem.exampleVi})
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              aria-label={`Nghe phát âm ${selectedItem.japanese}`}
              onClick={() => speakJapanese(selectedItem.japanese.split('/')[0].trim(), 0.85)}
              className="shrink-0 rounded-full bg-[#E85D4A]/15 text-[#E85D4A] hover:bg-[#E85D4A]/25 p-3 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          {selectedItem.mnemonicVi && (
            <p className="text-xs sm:text-sm surface-subtle rounded-xl px-3.5 py-2.5 m-0">
              <strong>Mẹo nhớ:</strong> {selectedItem.mnemonicVi}
            </p>
          )}
          {selectedItem.strokeOrder && (
            <p className="text-xs text-muted m-0">
              <strong>Thứ tự nét:</strong> {selectedItem.strokeOrder}
            </p>
          )}
          {selectedItem.notesVi && (
            <p className="text-xs text-muted m-0">
              <strong>Lưu ý:</strong> {selectedItem.notesVi}
            </p>
          )}
        </div>
      )}

      {mode === 'chart' && (
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
          {items.map((item) => {
            const active = selectedItem?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectChar(item)}
                aria-pressed={active}
                className={`rounded-2xl p-2.5 text-center border transition cursor-pointer ${
                  active
                    ? 'border-[#E85D4A] bg-[#E85D4A] text-white shadow-xs'
                    : 'surface-card hover:border-[#E85D4A]'
                }`}
              >
                <div lang="ja" className="font-jp text-2xl sm:text-3xl font-bold leading-tight">
                  {item.japanese.length > 3 ? item.japanese.split(' ')[0] : item.japanese}
                </div>
                <div className={`text-[11px] font-semibold mt-0.5 truncate ${active ? 'text-white/90' : 'text-muted'}`}>
                  {item.reading}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {mode === 'write' && selectedItem && (
        <div className="surface-card rounded-3xl p-5 space-y-4">
          <WritingCanvas
            guideChar={selectedItem.japanese.split('/')[0].trim()}
            label={`Tập viết nét chữ 「${selectedItem.japanese}」 (${selectedItem.reading})`}
          />
          <div className="flex flex-wrap gap-1.5 justify-center">
            {items.slice(0, 15).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectChar(item)}
                className={`w-10 h-10 rounded-xl font-jp text-lg font-bold border cursor-pointer ${
                  selectedItem.id === item.id
                    ? 'border-[#E85D4A] bg-[#E85D4A] text-white'
                    : 'surface-subtle border-transparent'
                }`}
              >
                {item.japanese.slice(0, 1)}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'drill' && drillTarget && (
        <div className="surface-card rounded-3xl p-6 text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-wide text-muted m-0">
            Luyện nhận diện nhanh · Câu {(drillIndex % items.length) + 1}/{items.length}
          </p>
          <div lang="ja" className="font-jp text-7xl font-bold">
            {drillTarget.japanese}
          </div>
          <button
            type="button"
            onClick={() => speakJapanese(drillTarget.japanese.split('/')[0].trim(), 0.85)}
            className="surface-subtle rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#E85D4A]" aria-hidden="true" />
            <span>Nghe gợi ý phát âm</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto pt-2">
            {drillOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleDrillAnswer(opt)}
                className="surface-subtle hover:border-[#E85D4A] border border-transparent rounded-2xl py-3 px-4 font-bold text-base cursor-pointer"
              >
                {opt.reading}
              </button>
            ))}
          </div>

          {drillFeedback && (
            <div className="space-y-2 pt-2">
              <div
                role="status"
                className={`text-sm font-bold inline-flex items-center gap-1.5 ${
                  drillFeedback === 'correct'
                    ? 'text-[#2F855A] dark:text-[#48BB78]'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {drillFeedback === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Chính xác! {drillTarget.japanese} = {drillTarget.reading}</span>
                  </>
                ) : (
                  <span>Chưa đúng, thử lại nhé! Mẹo: {drillTarget.mnemonicVi ?? drillTarget.meaningVi}</span>
                )}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setDrillIndex((i) => i + 1);
                    setDrillFeedback(null);
                  }}
                  className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2 text-xs cursor-pointer"
                >
                  Chữ tiếp theo →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ProvisionalBanner compact />
    </section>
  );
}
