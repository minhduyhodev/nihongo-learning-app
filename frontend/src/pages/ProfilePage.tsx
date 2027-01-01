import { useState } from 'react';
import { Award, CheckCircle2, Moon, RefreshCw, Smartphone, Sun, Type } from 'lucide-react';
import { ProvisionalBanner } from '../components/ProvisionalBanner';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import type { GoalLevel } from '../types/api';

export function ProfilePage() {
  const {
    session,
    setSession,
    furigana,
    toggleFurigana,
    darkMode,
    toggleDarkMode,
    todayDate,
    navigate,
  } = useApp();

  const [goal, setGoal] = useState<GoalLevel>(session?.goal ?? 'N5');
  const [minutesPerDay, setMinutesPerDay] = useState<number>(session?.minutesPerDay ?? 30);
  const [examDate, setExamDate] = useState<string>(session?.examDate ?? '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  async function handleSavePlan(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      const updated = await api.createSession({
        goal,
        examDate: examDate || undefined,
        minutesPerDay,
        placement: session?.placement ?? 'zero',
      });
      await api.recalculatePlan({ date: todayDate, minutesPerDay });
      setSession(updated);
      setSavedNotice('Đã lưu kế hoạch học mới và tự đồng bộ lịch Hôm nay!');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="profile-heading" className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 id="profile-heading" className="text-2xl font-extrabold m-0">
            Cá nhân & Cài đặt
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1 m-0">
            Quản lý kế hoạch ngày, bật/tắt Furigana, chế độ tối và cài ứng dụng PWA trên điện thoại.
          </p>
        </div>
        <button
          id="btn-profile-achievements"
          type="button"
          onClick={() => navigate({ screen: 'achievements' })}
          className="surface-card rounded-xl px-3 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Award className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
          <span>Thành tích</span>
        </button>
      </div>

      {/* Accessibility & display preferences */}
      <div className="surface-card rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-bold m-0">Hiển thị & Trợ năng</h2>

        <div className="flex items-center justify-between gap-3 py-2 border-b border-[var(--border-soft)]">
          <div className="flex items-start gap-2.5">
            <Type className="w-5 h-5 text-[#E85D4A] mt-0.5" aria-hidden="true" />
            <div>
              <div id="label-switch-furigana" className="font-bold text-sm">
                Hiển thị phiên âm Furigana
              </div>
              <div id="desc-switch-furigana" className="text-xs text-muted">
                Hiện chữ Hiragana nhỏ phía trên chữ Kanji trong toàn bộ bài học & flashcard.
              </div>
            </div>
          </div>
          <button
            id="switch-furigana"
            type="button"
            role="switch"
            aria-checked={furigana}
            aria-labelledby="label-switch-furigana"
            aria-describedby="desc-switch-furigana"
            onClick={toggleFurigana}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
              furigana ? 'bg-[#2F855A] text-white' : 'surface-subtle text-muted'
            }`}
          >
            <span aria-hidden="true">{furigana ? 'Đang bật' : 'Đang tắt'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 py-2">
          <div className="flex items-start gap-2.5">
            {darkMode ? (
              <Moon className="w-5 h-5 text-[#7AA7E8] mt-0.5" aria-hidden="true" />
            ) : (
              <Sun className="w-5 h-5 text-[#D97706] mt-0.5" aria-hidden="true" />
            )}
            <div>
              <div id="label-switch-darkmode" className="font-bold text-sm">
                Chế độ tối (Dark mode)
              </div>
              <div id="desc-switch-darkmode" className="text-xs text-muted">
                Dịu mắt khi học buổi tối 30–60 phút sau giờ học/làm.
              </div>
            </div>
          </div>
          <button
            id="switch-darkmode"
            type="button"
            role="switch"
            aria-checked={darkMode}
            aria-labelledby="label-switch-darkmode"
            aria-describedby="desc-switch-darkmode"
            onClick={toggleDarkMode}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
              darkMode ? 'bg-[#E85D4A] text-white' : 'surface-subtle text-muted'
            }`}
          >
            <span aria-hidden="true">{darkMode ? 'Đang bật' : 'Đang tắt'}</span>
          </button>
        </div>
      </div>

      {/* Study plan editor */}
      <form onSubmit={handleSavePlan} className="surface-card rounded-3xl p-5 space-y-4">
        <h2 className="text-base font-bold m-0">Kế hoạch học tập</h2>

        <div className="grid grid-cols-3 gap-2">
          {(['N5', 'N4', 'N3'] as GoalLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              aria-pressed={goal === lvl}
              onClick={() => setGoal(lvl)}
              className={`rounded-xl py-2.5 text-sm font-bold border cursor-pointer ${
                goal === lvl
                  ? 'border-[#E85D4A] bg-[#E85D4A] text-white'
                  : 'border-[var(--border-soft)]'
              }`}
            >
              Mục tiêu {lvl}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-minutes" className="text-xs font-bold text-muted">
            Thời lượng học mỗi ngày (30–60 phút)
          </label>
          <select
            id="profile-minutes"
            value={minutesPerDay}
            onChange={(e) => setMinutesPerDay(Number(e.target.value))}
            className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-sm font-semibold"
          >
            <option value={30}>30 phút (2 phiên 15 phút)</option>
            <option value={45}>45 phút (3 phiên 15 phút)</option>
            <option value={60}>60 phút (4 phiên 15 phút)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-exam-date" className="text-xs font-bold text-muted">
            Ngày thi dự kiến (tùy chọn)
          </label>
          <input
            id="profile-exam-date"
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          id="btn-save-profile-plan"
          type="submit"
          disabled={saving}
          className="w-full rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold py-3 text-sm cursor-pointer"
        >
          {saving ? 'Đang lưu...' : 'Lưu thay đổi kế hoạch'}
        </button>

        {savedNotice && (
          <div role="status" className="flex items-center gap-2 text-xs font-semibold text-[#2F855A] dark:text-[#48BB78]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{savedNotice}</span>
          </div>
        )}
      </form>

      {/* Quick actions + PWA info */}
      <div className="surface-card rounded-3xl p-5 space-y-3">
        <div className="flex items-start gap-2.5">
          <Smartphone className="w-5 h-5 text-[#2F855A] mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <div className="font-bold text-sm">Cài đặt như ứng dụng di động (PWA)</div>
            <p className="text-xs text-muted mt-0.5 m-0 leading-relaxed">
              Trên Safari (iOS) chọn <strong>Chia sẻ → Thêm vào Màn hình chính</strong>, hoặc trên Chrome (Android) chọn <strong>Cài đặt ứng dụng</strong> để mở NihonUp toàn màn hình.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-soft)]">
          <button
            type="button"
            onClick={() => navigate({ screen: 'placement' })}
            className="surface-subtle rounded-xl px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Làm lại kiểm tra đầu vào</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ screen: 'onboarding' })}
            className="surface-subtle rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            Mở lại màn hình Chào mừng
          </button>
        </div>
      </div>

      <ProvisionalBanner />
    </section>
  );
}
