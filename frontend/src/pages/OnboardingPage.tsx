import { useState } from 'react';
import { ArrowRight, Calendar, Clock, Compass, Sparkles } from 'lucide-react';
import { Mascot } from '../components/Mascot';
import { ProvisionalBanner } from '../components/ProvisionalBanner';
import { useApp } from '../context/AppContext';
import { api, ApiError } from '../services/api';
import type { GoalLevel, PlacementChoice } from '../types/api';

const GOALS: Array<{ id: GoalLevel; title: string; subtitle: string; note: string }> = [
  {
    id: 'N5',
    title: 'JLPT N5',
    subtitle: 'Nền tảng giao tiếp & đọc viết cơ bản',
    note: 'Khả dụng bản đầu: Nhập môn Kana + 5 bài N5',
  },
  {
    id: 'N4',
    title: 'JLPT N4',
    subtitle: 'Mở rộng ngữ pháp & hội thoại đời sống',
    note: 'Lộ trình tương lai — bắt đầu từ nền tảng N5',
  },
  {
    id: 'N3',
    title: 'JLPT N3',
    subtitle: 'Mục tiêu trung cấp (học/làm tại Nhật)',
    note: 'Lộ trình tương lai — bắt đầu từ nền tảng N5',
  },
];

const MINUTE_OPTIONS = [30, 45, 60];

export function OnboardingPage() {
  const { setSession, navigate, refreshProgress } = useApp();
  const [goal, setGoal] = useState<GoalLevel>('N5');
  const [examDate, setExamDate] = useState<string>('');
  const [minutesPerDay, setMinutesPerDay] = useState<number>(30);
  const [placement, setPlacement] = useState<PlacementChoice>('zero');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const created = await api.createSession({
        goal,
        examDate: examDate || undefined,
        minutesPerDay,
        placement,
      });
      setSession(created);
      await refreshProgress();
      if (placement === 'test') {
        navigate({ screen: 'placement' });
      } else {
        navigate({ screen: 'today' });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Không thể lưu kế hoạch học lúc này. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="onboarding-heading" className="space-y-6">
      <div className="surface-card rounded-3xl p-5 sm:p-6 space-y-4">
        <Mascot
          mood="happy"
          size="md"
          showPlaceholderNote
          message="Chào bạn! Mình là Mochi-kun. Cùng xây kế hoạch học tiếng Nhật gọn nhẹ theo từng phiên 15 phút mỗi ngày nhé."
        />
        <div>
          <h1 id="onboarding-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Bắt đầu hành trình tiếng Nhật
          </h1>
          <p className="mt-1.5 text-sm text-muted leading-relaxed">
            Thiết kế riêng cho người Việt bận học/làm: 30–60 phút/ngày, tự điều chỉnh khi bạn lỡ nghỉ mà không bỏ sót kiến thức.
          </p>
        </div>
      </div>

      <form onSubmit={handleStart} className="space-y-5">
        {/* Step 1: Goal */}
        <fieldset className="surface-card rounded-3xl p-5 space-y-3">
          <legend className="text-sm font-bold flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#E85D4A]" aria-hidden="true" />
            <span>1. Chọn mục tiêu của bạn</span>
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {GOALS.map((item) => {
              const selected = goal === item.id;
              return (
                <button
                  key={item.id}
                  id={`goal-${item.id}`}
                  type="button"
                  onClick={() => setGoal(item.id)}
                  aria-pressed={selected}
                  className={`text-left rounded-2xl p-3.5 border transition cursor-pointer ${
                    selected
                      ? 'border-[#E85D4A] bg-[#E85D4A]/10 dark:bg-[#E85D4A]/20'
                      : 'border-[var(--border-soft)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <div className="font-extrabold text-base">{item.title}</div>
                  <div className="text-xs text-muted mt-0.5">{item.subtitle}</div>
                  <div className="text-[11px] font-medium text-[#2F855A] dark:text-[#48BB78] mt-2">
                    {item.note}
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Step 2: Time & Optional Exam Date */}
        <div className="surface-card rounded-3xl p-5 space-y-4">
          <div className="space-y-2.5">
            <label className="text-sm font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E85D4A]" aria-hidden="true" />
              <span>2. Thời lượng học mỗi ngày (chia phiên 15 phút)</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {MINUTE_OPTIONS.map((mins) => {
                const selected = minutesPerDay === mins;
                return (
                  <button
                    key={mins}
                    id={`minutes-${mins}`}
                    type="button"
                    onClick={() => setMinutesPerDay(mins)}
                    aria-pressed={selected}
                    className={`rounded-2xl py-3 px-2 text-center border font-bold transition cursor-pointer ${
                      selected
                        ? 'border-[#E85D4A] bg-[#E85D4A] text-white'
                        : 'border-[var(--border-soft)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <div className="text-lg">{mins} phút</div>
                    <div className={`text-[11px] font-medium ${selected ? 'text-white/90' : 'text-muted'}`}>
                      {mins / 15} phiên/ngày
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="exam-date" className="text-sm font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#E85D4A]" aria-hidden="true" />
              <span>Ngày dự kiến thi JLPT (tùy chọn)</span>
            </label>
            <input
              id="exam-date"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Step 3: Placement Choice */}
        <fieldset className="surface-card rounded-3xl p-5 space-y-3">
          <legend className="text-sm font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E85D4A]" aria-hidden="true" />
            <span>3. Điểm xuất phát của bạn</span>
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              id="placement-zero"
              type="button"
              onClick={() => setPlacement('zero')}
              aria-pressed={placement === 'zero'}
              className={`text-left rounded-2xl p-4 border transition cursor-pointer ${
                placement === 'zero'
                  ? 'border-[#E85D4A] bg-[#E85D4A]/10 dark:bg-[#E85D4A]/20'
                  : 'border-[var(--border-soft)] hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <div className="font-bold text-sm">Bắt đầu từ số 0</div>
              <p className="text-xs text-muted mt-1 m-0">
                Bỏ qua kiểm tra đầu vào, vào thẳng Nhập môn Hiragana từ những nét đầu tiên.
              </p>
            </button>
            <button
              id="placement-test"
              type="button"
              onClick={() => setPlacement('test')}
              aria-pressed={placement === 'test'}
              className={`text-left rounded-2xl p-4 border transition cursor-pointer ${
                placement === 'test'
                  ? 'border-[#E85D4A] bg-[#E85D4A]/10 dark:bg-[#E85D4A]/20'
                  : 'border-[var(--border-soft)] hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <div className="font-bold text-sm">Làm kiểm tra đầu vào (5 câu)</div>
              <p className="text-xs text-muted mt-1 m-0">
                Kiểm tra nhanh Kana & N5 căn bản (khoảng 2 phút) để chọn đúng chặng khởi đầu.
              </p>
            </button>
          </div>
        </fieldset>

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <button
          id="btn-start-learning"
          type="submit"
          disabled={submitting}
          className="w-full rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] disabled:opacity-60 text-white font-bold py-3.5 px-6 text-base flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
        >
          <span>
            {submitting
              ? 'Đang tạo kế hoạch...'
              : placement === 'test'
                ? 'Vào kiểm tra đầu vào'
                : 'Tạo kế hoạch & Học ngay'}
          </span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </form>

      <ProvisionalBanner compact />
    </section>
  );
}
