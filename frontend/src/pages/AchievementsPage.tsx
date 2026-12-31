import { Award, Flame, MapPin, Shield } from 'lucide-react';
import { Mascot } from '../components/Mascot';
import { useApp } from '../context/AppContext';

interface JapanStop {
  id: string;
  region: string;
  requiredLessons: number;
  cx: number;
  cy: number;
}

const JAPAN_STOPS: JapanStop[] = [
  { id: 'kyushu', region: 'Kyushu (Nhập môn)', requiredLessons: 0, cx: 88, cy: 220 },
  { id: 'kansai', region: 'Osaka / Kyoto (Kana)', requiredLessons: 2, cx: 155, cy: 185 },
  { id: 'chubu', region: 'Núi Phú Sĩ (N5 Bài 1–2)', requiredLessons: 4, cx: 205, cy: 162 },
  { id: 'kanto', region: 'Tokyo (N5 Bài 3–4)', requiredLessons: 6, cx: 238, cy: 155 },
  { id: 'tohoku', region: 'Tohoku (N5 Bài 5)', requiredLessons: 8, cx: 252, cy: 105 },
  { id: 'hokkaido', region: 'Hokkaido (Ôn tổng hợp)', requiredLessons: 9, cx: 276, cy: 48 },
];

export function AchievementsPage() {
  const { progress, totalInitialLessons, navigate } = useApp();
  const completedCount = progress?.completedLessonIds.length ?? 0;

  return (
    <section aria-labelledby="achievements-heading" className="space-y-5">
      <div className="surface-card rounded-3xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 id="achievements-heading" className="text-2xl font-extrabold m-0">
              Thành tích & Hành trình Nhật Bản
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1 m-0">
              Giữ nhịp học đều, nghỉ bù không áp lực và mở khóa từng vùng đất Nhật Bản qua mỗi bài đạt ≥80%.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ screen: 'profile' })}
            className="surface-subtle rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
          >
            Cá nhân
          </button>
        </div>

        <Mascot
          mood="cheer"
          size="sm"
          message={`Bạn đang giữ chuỗi ${progress?.streakDays ?? 1} ngày và đã hoàn thành ${completedCount}/${totalInitialLessons} mốc bản đầu. Cứ học từng phiên 15 phút là tiến bộ rõ rệt!`}
        />

        <div className="grid grid-cols-3 gap-2.5">
          <div className="surface-subtle rounded-2xl p-3">
            <div className="text-xs text-muted inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              <span>Streak</span>
            </div>
            <div className="text-xl font-extrabold mt-0.5">{progress?.streakDays ?? 1} ngày</div>
          </div>
          <div className="surface-subtle rounded-2xl p-3">
            <div className="text-xs text-muted">Lượt Quiz</div>
            <div className="text-xl font-extrabold mt-0.5">{progress?.attemptCount ?? 0}</div>
          </div>
          <div className="surface-subtle rounded-2xl p-3">
            <div className="text-xs text-muted">Huy hiệu</div>
            <div className="text-xl font-extrabold mt-0.5">{progress?.badges.length ?? 1}</div>
          </div>
        </div>
      </div>

      {/* Japan progress map SVG */}
      <div className="surface-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-base">
          <MapPin className="w-5 h-5 text-[#E85D4A]" aria-hidden="true" />
          <span>Bản đồ hành trình Nhật Bản ({completedCount}/{totalInitialLessons} chặng)</span>
        </div>

        <div className="rounded-2xl bg-sky-50 dark:bg-slate-900/80 border border-[var(--border-soft)] p-3 overflow-hidden">
          <svg
            viewBox="0 0 360 265"
            className="w-full max-w-md mx-auto h-auto"
            role="img"
            aria-label="Bản đồ Nhật Bản mở theo tiến độ bài học"
          >
            {/* Stylized archipelago silhouettes */}
            <path
              d="M250 28 C275 20 302 34 298 58 C290 74 264 74 252 60 Z"
              fill={completedCount >= 9 ? '#2F855A' : '#CBD5E1'}
              opacity="0.7"
            />
            <path
              d="M245 78 C264 88 265 130 248 160 C228 184 180 198 135 200 C124 192 130 176 155 170 C190 160 218 138 232 95 Z"
              fill={completedCount >= 4 ? '#48BB78' : '#CBD5E1'}
              opacity="0.65"
            />
            <path
              d="M72 204 C92 198 108 214 102 238 C86 246 70 232 72 204 Z"
              fill="#2F855A"
              opacity="0.75"
            />

            {/* Journey path */}
            <path
              d="M88 220 Q125 204 155 185 T205 162 T238 155 T252 105 T276 48"
              fill="none"
              stroke="#E85D4A"
              strokeWidth="3"
              strokeDasharray="6 5"
            />

            {/* Stops */}
            {JAPAN_STOPS.map((stop) => {
              const unlocked = completedCount >= stop.requiredLessons;
              return (
                <g key={stop.id}>
                  <circle
                    cx={stop.cx}
                    cy={stop.cy}
                    r={unlocked ? 8 : 6}
                    fill={unlocked ? '#E85D4A' : '#94A3B8'}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 m-0 p-0 list-none">
          {JAPAN_STOPS.map((stop) => {
            const unlocked = completedCount >= stop.requiredLessons;
            return (
              <li
                key={stop.id}
                className={`rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-between ${
                  unlocked
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'surface-subtle text-muted'
                }`}
              >
                <span>{stop.region}</span>
                <span>{unlocked ? 'Đã mở' : `Cần ${stop.requiredLessons} bài`}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Badges */}
      <div className="surface-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-base">
          <Award className="w-5 h-5 text-[#D97706]" aria-hidden="true" />
          <span>Huy hiệu đã đạt</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(progress?.badges ?? ['Khởi hành NihonUp']).map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 px-3.5 py-1.5 text-xs font-bold"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              {badge}
            </span>
          ))}
        </div>
        <p className="text-xs text-muted m-0">
          Bảng xếp hạng cộng đồng tùy chọn là tính năng mở rộng sau bản đầu (không tạo dữ liệu giả ở bản đầu).
        </p>
      </div>
    </section>
  );
}
