import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  HelpCircle,
  MessageCircle,
  PenTool,
  PlayCircle,
  Volume2,
} from 'lucide-react';
import { ProvisionalBanner } from '../components/ProvisionalBanner';
import { RubyText } from '../components/RubyText';
import { WritingCanvas } from '../components/WritingCanvas';
import { useApp } from '../context/AppContext';
import { api, ApiError } from '../services/api';
import { speakJapanese } from '../services/speech';
import type { LessonDetail, SectionType } from '../types/api';

interface LessonPageProps {
  lessonId: string;
}

const TAB_LABELS: Partial<Record<SectionType, string>> = {
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  kanji: 'Kanji',
  dialogue: 'Hội thoại',
};

const CORE_TYPES: SectionType[] = ['vocab', 'grammar', 'kanji', 'dialogue'];

export function LessonPage({ lessonId }: LessonPageProps) {
  const { navigate } = useApp();
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [activeTab, setActiveTab] = useState<SectionType>('vocab');
  const [practiceKanji, setPracticeKanji] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getLessonDetail(lessonId)
      .then((data) => {
        if (!active) return;
        setLesson(data);
        const firstCore = data.sections.find((s) => CORE_TYPES.includes(s.type));
        setActiveTab(firstCore?.type ?? 'vocab');
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : 'Không thể tải nội dung bài học.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lessonId]);

  const coreSections = useMemo(
    () => (lesson?.sections ?? []).filter((s) => CORE_TYPES.includes(s.type)),
    [lesson],
  );
  const hasSkills = useMemo(
    () =>
      (lesson?.sections ?? []).some((s) =>
        ['listening', 'reading', 'speaking', 'writing'].includes(s.type),
      ),
    [lesson],
  );

  const currentSection = coreSections.find((s) => s.type === activeTab) ?? coreSections[0];

  if (loading) {
    return <div className="surface-card rounded-3xl p-6 text-center text-sm text-muted">Đang tải bài học...</div>;
  }

  if (error || !lesson) {
    return (
      <div className="surface-card rounded-3xl p-6 space-y-3">
        <p className="text-sm text-red-600 dark:text-red-300 m-0">{error ?? 'Không tìm thấy bài học.'}</p>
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
    <section aria-labelledby="lesson-heading" className="space-y-5">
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
          {hasSkills && (
            <button
              id="btn-open-skills"
              type="button"
              onClick={() => navigate({ screen: 'skills', lessonId })}
              className="surface-card border-[#2F855A] text-[#2F855A] dark:text-[#48BB78] rounded-xl px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>4 Kỹ năng</span>
            </button>
          )}
          <button
            id="btn-lesson-to-quiz"
            type="button"
            onClick={() => navigate({ screen: 'quiz', lessonId })}
            className="rounded-xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold px-3.5 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Làm Quiz</span>
          </button>
        </div>
      </div>

      {/* Lesson header + objectives */}
      <div className="surface-card rounded-3xl p-5 space-y-3">
        <div className="text-xs font-bold text-[#E85D4A] uppercase tracking-wide">
          Phiên 15 phút · {lesson.level}
        </div>
        <h1 id="lesson-heading" className="text-xl sm:text-2xl font-extrabold m-0">
          {lesson.title}
        </h1>
        <div className="surface-subtle rounded-2xl p-3.5 space-y-1.5">
          <div className="text-xs font-bold flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#E85D4A]" aria-hidden="true" />
            <span>Mục tiêu sau phiên học</span>
          </div>
          <ul className="space-y-1 text-xs sm:text-sm text-muted pl-4 m-0">
            {lesson.objectives.map((obj) => (
              <li key={obj}>{obj}</li>
            ))}
          </ul>
        </div>

        {/* Section tabs */}
        {coreSections.length > 0 && (
          <div role="tablist" aria-label="Nội dung bài học" className="flex flex-wrap gap-2 pt-1">
            {coreSections.map((sec) => {
              const active = currentSection?.id === sec.id;
              return (
                <button
                  key={sec.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(sec.type)}
                  className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold cursor-pointer ${
                    active ? 'bg-[#E85D4A] text-white' : 'surface-subtle'
                  }`}
                >
                  {TAB_LABELS[sec.type] ?? sec.title} ({sec.items.length})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {coreSections.length === 0 && hasSkills && (
        <div className="surface-card rounded-3xl p-5 space-y-3">
          <h2 className="text-base font-bold m-0">Bài ôn tổng hợp 4 kỹ năng</h2>
          <p className="text-sm text-muted m-0">
            Bài này tổng hợp trực tiếp phần Đọc hiểu, Nghe hiểu, Nói đuổi và Viết từ các bài trước. Hãy vào phần luyện 4 kỹ năng rồi làm Quiz tổng hợp!
          </p>
          <button
            type="button"
            onClick={() => navigate({ screen: 'skills', lessonId })}
            className="rounded-xl bg-[#2F855A] text-white font-bold px-4 py-2.5 text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" aria-hidden="true" />
            <span>Mở bài ôn 4 kỹ năng</span>
          </button>
        </div>
      )}

      {/* Section body */}
      {currentSection && (
        <div className="space-y-3">
          {currentSection.type === 'vocab' &&
            currentSection.items.map((item) => (
              <article key={item.id} className="surface-card rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-2xl font-bold">
                      <RubyText japanese={item.japanese} reading={item.reading} />
                    </div>
                    <div className="text-sm font-semibold text-[#2F855A] dark:text-[#48BB78] mt-0.5">
                      {item.meaningVi}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Phát âm ${item.japanese}`}
                    onClick={() => speakJapanese(item.japanese, 0.9)}
                    className="rounded-full surface-subtle p-2.5 text-[#E85D4A] hover:opacity-90 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                {item.exampleJa && (
                  <div className="surface-subtle rounded-xl px-3 py-2 text-xs sm:text-sm space-y-0.5">
                    <div className="font-jp font-semibold">{item.exampleJa}</div>
                    <div className="text-muted">{item.exampleVi}</div>
                  </div>
                )}
              </article>
            ))}

          {currentSection.type === 'grammar' &&
            currentSection.items.map((item) => (
              <article key={item.id} className="surface-card rounded-2xl p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-jp text-lg sm:text-xl font-extrabold text-[#E85D4A] m-0">
                      {item.japanese}
                    </h2>
                    <div className="text-sm font-bold mt-0.5">{item.meaningVi}</div>
                  </div>
                  {item.exampleJa && (
                    <button
                      type="button"
                      aria-label={`Nghe ví dụ ${item.exampleJa}`}
                      onClick={() => speakJapanese(item.exampleJa ?? item.japanese, 0.9)}
                      className="rounded-full surface-subtle p-2 text-[#E85D4A] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {item.grammarPattern && (
                  <div className="text-xs font-semibold surface-subtle rounded-xl px-3 py-2">
                    Cấu trúc: {item.grammarPattern}
                  </div>
                )}
                {item.exampleJa && (
                  <div className="rounded-xl border border-[var(--border-soft)] px-3.5 py-2.5 text-sm space-y-0.5">
                    <div className="font-jp font-semibold">{item.exampleJa}</div>
                    <div className="text-xs text-muted">{item.exampleVi}</div>
                  </div>
                )}
                {item.notesVi && (
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item.notesVi}</span>
                  </div>
                )}
              </article>
            ))}

          {currentSection.type === 'kanji' &&
            currentSection.items.map((item) => (
              <article key={item.id} className="surface-card rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      lang="ja"
                      className="font-jp text-5xl font-bold w-20 h-20 rounded-2xl surface-subtle flex items-center justify-center shrink-0"
                    >
                      {item.kanji ?? item.japanese}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-[#E85D4A]">
                          {item.hanViet}
                        </span>
                        <span className="text-sm font-bold">— {item.meaningVi}</span>
                      </div>
                      <div className="text-xs text-muted">
                        <strong>On:</strong> {item.on} · <strong>Kun:</strong> {item.kun}
                      </div>
                      <div className="text-xs text-muted">
                        <strong>Bộ thủ:</strong> {item.radical}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPracticeKanji((prev) =>
                        prev === (item.kanji ?? item.japanese) ? null : (item.kanji ?? item.japanese),
                      )
                    }
                    className="surface-subtle rounded-xl px-2.5 py-2 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tập viết</span>
                  </button>
                </div>
                {item.strokeOrder && (
                  <p className="text-xs text-muted m-0">
                    <strong>Thứ tự nét:</strong> {item.strokeOrder}
                  </p>
                )}
                {item.mnemonicVi && (
                  <p className="text-xs surface-subtle rounded-xl px-3.5 py-2 m-0">
                    <strong>Mẹo nhớ:</strong> {item.mnemonicVi}
                  </p>
                )}
                {practiceKanji === (item.kanji ?? item.japanese) && (
                  <div className="pt-2">
                    <WritingCanvas guideChar={item.kanji ?? item.japanese} />
                  </div>
                )}
              </article>
            ))}

          {currentSection.type === 'dialogue' && (
            <div className="surface-card rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <MessageCircle className="w-4 h-4 text-[#E85D4A]" aria-hidden="true" />
                <span>{currentSection.title}</span>
              </div>
              <div className="space-y-3">
                {currentSection.items.map((line) => (
                  <div
                    key={line.id}
                    className="surface-subtle rounded-2xl p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-base sm:text-lg font-bold">
                        <RubyText japanese={line.japanese} reading={line.reading} />
                      </div>
                      <div className="text-xs sm:text-sm text-muted">{line.meaningVi}</div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Nghe câu thoại ${line.japanese}`}
                      onClick={() => speakJapanese(line.japanese, 0.9)}
                      className="shrink-0 rounded-full surface-card p-2 text-[#E85D4A] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Next step CTA bar */}
      <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs sm:text-sm text-muted">
          Đã nắm kiến thức chính? Luyện 4 kỹ năng rồi làm Quiz đạt ≥80% để mở bài tiếp theo.
        </div>
        <div className="flex gap-2">
          {hasSkills && (
            <button
              type="button"
              onClick={() => navigate({ screen: 'skills', lessonId })}
              className="rounded-xl surface-subtle font-bold px-4 py-2 text-xs sm:text-sm cursor-pointer"
            >
              Luyện 4 kỹ năng
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate({ screen: 'quiz', lessonId })}
            className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2 text-xs sm:text-sm cursor-pointer"
          >
            Làm Quiz ngay →
          </button>
        </div>
      </div>

      <ProvisionalBanner compact />
    </section>
  );
}
