import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Lock, PlayCircle, Sparkles } from 'lucide-react';
import { ProvisionalBanner } from '../components/ProvisionalBanner';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import type { CurriculumLevel, LessonSummary } from '../types/api';

const LEVEL_TABS: Array<{ id: CurriculumLevel; label: string; subtitle: string; available: boolean }> = [
  { id: 'starter', label: 'Nhập môn', subtitle: 'Kana đầy đủ', available: true },
  { id: 'N5', label: 'N5', subtitle: '5 bài + ôn tổng hợp', available: true },
  { id: 'N4', label: 'N4', subtitle: 'Roadmap', available: false },
  { id: 'N3', label: 'N3', subtitle: 'Roadmap', available: false },
];

export function RoadmapPage() {
  const { openLessonFlow, navigate } = useApp();
  const [selectedLevel, setSelectedLevel] = useState<CurriculumLevel>('starter');
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getLessons(selectedLevel)
      .then((res) => {
        if (active) setLessons(res.items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedLevel]);

  const isFutureLevel = selectedLevel === 'N4' || selectedLevel === 'N3';

  return (
    <section aria-labelledby="roadmap-heading" className="space-y-5">
      <div>
        <h1 id="roadmap-heading" className="text-2xl font-extrabold">
          Lộ trình học tiếng Nhật
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1 m-0">
          Hoàn thành quiz đạt từ <strong>80% trở lên</strong> để mở khóa bài kế tiếp. Nếu dưới 80%, hệ thống gợi ý ôn phần sai.
        </p>
      </div>

      {/* Level tabs */}
      <div role="tablist" aria-label="Cấp độ lộ trình" className="grid grid-cols-4 gap-2">
        {LEVEL_TABS.map((tab) => {
          const active = selectedLevel === tab.id;
          return (
            <button
              key={tab.id}
              id={`roadmap-tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setSelectedLevel(tab.id)}
              className={`rounded-2xl p-2.5 text-center border transition cursor-pointer ${
                active
                  ? 'border-[#E85D4A] bg-[#E85D4A] text-white shadow-xs'
                  : 'surface-card hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <div className="font-extrabold text-sm">{tab.label}</div>
              <div className={`text-[10px] mt-0.5 ${active ? 'text-white/90' : 'text-muted'}`}>
                {tab.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {isFutureLevel && (
        <div
          role="note"
          className="surface-card rounded-2xl p-4 border-dashed border-2 border-[var(--border-soft)] space-y-1.5"
        >
          <div className="font-bold text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
            <span>Cấp {selectedLevel} thuộc lộ trình mở rộng (chưa mở ở bản đầu)</span>
          </div>
          <p className="text-xs text-muted m-0 leading-relaxed">
            Bản phát hành đầu tiên tập trung trọn vẹn Nhập môn Kana + 5 bài N5 + 1 bài ôn tổng hợp. Nội dung {selectedLevel} sẽ được mở sau khi hoàn thiện và có giáo viên tiếng Nhật duyệt.
          </p>
        </div>
      )}

      {loading ? (
        <div className="surface-card rounded-2xl p-6 text-center text-sm text-muted">
          Đang tải danh sách bài học...
        </div>
      ) : (
        <ol className="space-y-3 m-0 p-0 list-none">
          {lessons.map((lesson) => {
            const isLocked = lesson.locked;
            return (
              <li key={lesson.id} className="surface-card rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl font-extrabold text-sm ${
                        lesson.completed
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                          : isLocked
                            ? 'surface-subtle text-muted'
                            : 'bg-[#E85D4A]/15 text-[#E85D4A]'
                      }`}
                    >
                      {lesson.completed ? (
                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      ) : isLocked ? (
                        <Lock className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        lesson.order
                      )}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
                          {lesson.type === 'kana'
                            ? 'Nhập môn Kana'
                            : lesson.type === 'review'
                              ? 'Ôn tổng hợp'
                              : lesson.level}
                        </span>
                        {lesson.completed && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                            Đã đạt ≥80%
                          </span>
                        )}
                        {isLocked && !isFutureLevel && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full surface-subtle text-muted">
                            Cần vượt bài trước
                          </span>
                        )}
                      </div>
                      <h2 className="font-bold text-base mt-0.5 m-0">{lesson.title}</h2>
                      <p className="text-xs text-muted mt-1 m-0 leading-relaxed">
                        {lesson.description}
                      </p>
                    </div>
                  </div>
                </div>

                {!isLocked && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      id={`open-lesson-${lesson.id}`}
                      type="button"
                      onClick={() => openLessonFlow(lesson.id)}
                      className="flex-1 min-w-[120px] rounded-xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold py-2 px-3.5 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>Vào học</span>
                    </button>
                    {!lesson.id.startsWith('kana-') && lesson.type === 'lesson' && (
                      <button
                        type="button"
                        onClick={() => navigate({ screen: 'skills', lessonId: lesson.id })}
                        className="rounded-xl surface-subtle hover:opacity-90 font-bold py-2 px-3.5 text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <PlayCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Kỹ năng</span>
                      </button>
                    )}
                    <button
                      id={`open-quiz-${lesson.id}`}
                      type="button"
                      onClick={() => navigate({ screen: 'quiz', lessonId: lesson.id })}
                      className="rounded-xl border border-[#E85D4A] text-[#E85D4A] hover:bg-[#E85D4A]/10 font-bold py-2 px-3.5 text-xs sm:text-sm cursor-pointer"
                    >
                      Làm Quiz
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <ProvisionalBanner compact />
    </section>
  );
}
