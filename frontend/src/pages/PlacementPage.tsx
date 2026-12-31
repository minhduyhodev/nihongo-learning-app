import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, SkipForward } from 'lucide-react';
import { Mascot } from '../components/Mascot';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import type { PlacementSubmitResponse, QuizQuestion } from '../types/api';

export function PlacementPage() {
  const { navigate, refreshProgress } = useApp();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<PlacementSubmitResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getPlacement()
      .then((data) => {
        if (active) setQuestions(data.questions);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q.id,
          optionId: answers[q.id] ?? '',
        })),
      };
      const res = await api.submitPlacement(payload);
      setResult(res);
      await refreshProgress();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="surface-card rounded-3xl p-6 text-center text-sm text-muted">
        Đang tải câu hỏi kiểm tra đầu vào...
      </div>
    );
  }

  if (result) {
    return (
      <section aria-labelledby="placement-result-heading" className="space-y-5">
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#2F855A] dark:text-[#48BB78] font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <span>Đã hoàn thành kiểm tra đầu vào</span>
          </div>
          <h1 id="placement-result-heading" className="text-2xl font-extrabold">
            Mốc đề xuất: {result.startingLevel === 'N5' ? 'Bắt đầu từ N5 Bài 1' : 'Nhập môn Hiragana'}
          </h1>
          <Mascot mood="cheer" size="md" message={result.recommendationVi} />
          <button
            id="btn-placement-to-today"
            type="button"
            onClick={() => navigate({ screen: 'today' })}
            className="w-full rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold py-3.5 px-5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Vào kế hoạch Hôm nay</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }

  const answeredCount = Object.keys(answers).length;

  return (
    <section aria-labelledby="placement-heading" className="space-y-5">
      <div className="surface-card rounded-3xl p-5 flex items-start justify-between gap-3">
        <div>
          <h1 id="placement-heading" className="text-xl sm:text-2xl font-extrabold">
            Kiểm tra đầu vào nhanh
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1 m-0">
            5 câu hỏi ngắn giúp xác định bạn nên bắt đầu từ Nhập môn Kana hay N5 Bài 1. Không biết cứ chọn bỏ qua!
          </p>
        </div>
        <button
          id="btn-skip-placement"
          type="button"
          onClick={() => navigate({ screen: 'today' })}
          className="shrink-0 surface-subtle rounded-xl px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Bỏ qua</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {questions.map((q, index) => (
          <fieldset key={q.id} className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <legend className="font-bold text-sm sm:text-base leading-snug">
              Câu {index + 1}. <span className="font-jp">{q.prompt}</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {q.options.map((opt) => {
                const selected = answers[q.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                    aria-pressed={selected}
                    className={`text-left rounded-xl px-3.5 py-2.5 border text-sm font-medium font-jp transition cursor-pointer ${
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
          id="btn-submit-placement"
          type="submit"
          disabled={submitting || answeredCount < questions.length}
          className="w-full rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] disabled:opacity-50 text-white font-bold py-3.5 px-6 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{submitting ? 'Đang chấm điểm...' : `Xem gợi ý lộ trình (${answeredCount}/${questions.length})`}</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
