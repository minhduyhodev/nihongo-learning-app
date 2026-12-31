import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Unlock,
  XCircle,
} from 'lucide-react';
import { Mascot } from '../components/Mascot';
import { useApp } from '../context/AppContext';
import { api, ApiError } from '../services/api';
import type { QuizAttemptResponse, QuizQuestion } from '../types/api';

interface QuizPageProps {
  lessonId: string;
}

function makeAttemptId(lessonId: string): string {
  return `att-${lessonId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function QuizPage({ lessonId }: QuizPageProps) {
  const { navigate, openLessonFlow, refreshProgress } = useApp();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attemptId, setAttemptId] = useState<string>(() => makeAttemptId(lessonId));
  const [result, setResult] = useState<QuizAttemptResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setResult(null);
    setAnswers({});
    setAttemptId(makeAttemptId(lessonId));

    api
      .getLessonQuiz(lessonId)
      .then((res) => {
        if (active) setQuestions(res.questions);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'Không thể tải bài kiểm tra.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lessonId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.submitQuizAttempt({
        lessonId,
        attemptId,
        answers: questions.map((q) => ({
          questionId: q.id,
          optionId: answers[q.id] ?? '',
        })),
      });
      setResult(res);
      await refreshProgress();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể nộp bài kiểm tra.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleRetry() {
    setResult(null);
    setAnswers({});
    setAttemptId(makeAttemptId(lessonId));
  }

  if (loading) {
    return <div className="surface-card rounded-3xl p-6 text-center text-sm text-muted">Đang tải bộ câu hỏi Quiz...</div>;
  }

  if (error) {
    return (
      <div className="surface-card rounded-3xl p-6 space-y-3">
        <p className="text-sm text-red-600 dark:text-red-300 m-0">{error}</p>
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

  const answeredCount = Object.keys(answers).length;

  return (
    <section aria-labelledby="quiz-heading" className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => openLessonFlow(lessonId)}
          className="surface-subtle rounded-xl px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Quay lại bài học</span>
        </button>
        <span className="text-xs font-bold text-muted">Điều kiện mở khóa: ≥80%</span>
      </div>

      {result ? (
        <div className="space-y-4">
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div
                  className={`text-xs font-bold uppercase ${
                    result.passed
                      ? 'text-[#2F855A] dark:text-[#48BB78]'
                      : 'text-[#E85D4A]'
                  }`}
                >
                  {result.passed ? 'Đạt yêu cầu mở khóa' : 'Chưa đạt 80% — cần ôn phần sai'}
                </div>
                <h1 id="quiz-heading" className="text-3xl font-extrabold mt-1 m-0">
                  {result.scorePercent}% ({result.correctCount}/{result.total} câu đúng)
                </h1>
              </div>
              {result.passed && result.unlockedLessonId && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 px-3 py-1.5 text-xs font-bold">
                  <Unlock className="w-4 h-4" aria-hidden="true" />
                  <span>Đã mở bài mới!</span>
                </span>
              )}
            </div>

            <Mascot
              mood={result.passed ? 'cheer' : 'curious'}
              size="sm"
              message={
                result.passed
                  ? 'Tuyệt vời! Bạn đã đạt từ 80% trở lên và mở khóa chặng học tiếp theo.'
                  : 'Đừng lo nhé! Các câu sai đã được lưu tự động vào Sổ lỗi sai. Xem giải thích bên dưới rồi làm lại để mở bài tiếp theo.'
              }
            />

            <div className="flex flex-wrap gap-2.5 pt-1">
              {result.passed && result.unlockedLessonId ? (
                <button
                  id="btn-open-unlocked-lesson"
                  type="button"
                  onClick={() => openLessonFlow(result.unlockedLessonId!)}
                  className="flex-1 rounded-2xl bg-[#2F855A] hover:bg-[#276749] text-white font-bold py-3 px-5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Học bài vừa mở khóa</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <>
                  <button
                    id="btn-quiz-to-errors"
                    type="button"
                    onClick={() => navigate({ screen: 'review', subTab: 'errors' })}
                    className="flex-1 rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold py-3 px-4 text-sm cursor-pointer"
                  >
                    Ôn Sổ lỗi sai
                  </button>
                  <button
                    id="btn-quiz-retry"
                    type="button"
                    onClick={handleRetry}
                    className="rounded-2xl surface-subtle font-bold py-3 px-4 text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Làm lại Quiz</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => navigate({ screen: 'roadmap' })}
                className="rounded-2xl surface-subtle font-bold py-3 px-4 text-sm cursor-pointer"
              >
                Về Lộ trình
              </button>
            </div>
          </div>

          {/* Detailed explanations */}
          <div className="space-y-2.5">
            <h2 className="text-base font-bold m-0">Giải thích chi tiết từng câu</h2>
            {questions.map((q, idx) => {
              const itemResult = result.results.find((r) => r.questionId === q.id);
              const isCorrect = itemResult?.correct ?? false;
              return (
                <article
                  key={q.id}
                  className={`surface-card rounded-2xl p-4 space-y-1.5 border-l-4 ${
                    isCorrect ? 'border-l-[#2F855A]' : 'border-l-[#E85D4A]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2F855A] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#E85D4A] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div className="font-bold text-sm font-jp">
                      Câu {idx + 1}. {q.prompt}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-muted pl-6 m-0">
                    {itemResult?.explanationVi}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="surface-card rounded-3xl p-5">
            <h1 id="quiz-heading" className="text-xl font-extrabold m-0">
              Bài kiểm tra hoàn thành bài học
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1 m-0">
              Trả lời đúng tối thiểu 80% ({Math.ceil(questions.length * 0.8)}/{questions.length} câu) để mở khóa bài kế tiếp.
            </p>
          </div>

          {questions.map((q, idx) => (
            <fieldset key={q.id} className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
              <legend className="font-bold text-sm sm:text-base font-jp">
                Câu {idx + 1}. {q.prompt}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                      className={`text-left rounded-xl px-3.5 py-2.5 border text-sm font-jp transition cursor-pointer ${
                        selected
                          ? 'border-[#E85D4A] bg-[#E85D4A]/10 dark:bg-[#E85D4A]/20 font-bold'
                          : 'border-[var(--border-soft)] hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <button
            id="btn-submit-quiz"
            type="submit"
            disabled={submitting || answeredCount < questions.length}
            className="w-full rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] disabled:opacity-50 text-white font-bold py-3.5 px-6 text-base cursor-pointer"
          >
            {submitting
              ? 'Đang chấm bài...'
              : `Nộp bài Quiz (${answeredCount}/${questions.length} câu)`}
          </button>
        </form>
      )}
    </section>
  );
}
