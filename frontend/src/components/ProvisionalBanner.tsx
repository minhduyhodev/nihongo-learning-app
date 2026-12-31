import { Info } from 'lucide-react';

interface ProvisionalBannerProps {
  compact?: boolean;
}

export function ProvisionalBanner({ compact = false }: ProvisionalBannerProps) {
  return (
    <div
      role="note"
      className={`flex items-start gap-2.5 rounded-xl border border-amber-300/60 bg-amber-50/80 dark:border-amber-700/60 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
      }`}
    >
      <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <p className="m-0 leading-relaxed">
        <strong>Nội dung mẫu bản đầu:</strong> Dữ liệu tự soạn cho phạm vi Nhập môn + 5 bài N5, đang chờ giáo viên tiếng Nhật duyệt trước khi phát hành chính thức.
      </p>
    </div>
  );
}
