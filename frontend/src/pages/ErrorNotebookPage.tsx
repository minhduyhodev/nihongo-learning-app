import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import type { ErrorItem } from '../types/api';

export function ErrorNotebookPage() {
  const { navigate } = useApp();
  const [errors, setErrors] = useState<ErrorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [mixMode, setMixMode] = useState<'errors-only' | 'mixed'>('mixed');

  useEffect(() => {
    let active = true;
    api
      .getErrors()
      .then((res) => {
        if (active) setErrors(res.items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="surface-card rounded-3xl p-6 text-center text-sm text-muted">Đang tải Sổ lỗi sai...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="surface-card rounded-3xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold m-0">Sổ lỗi sai tự động</h2>
            <p className="text-xs text-muted mt-0.5 m-0">
              Mọi câu làm sai trong Quiz tự động lưu vào đây để bạn ôn đúng chỗ hổng.
            </p>
          </div>
          <div className="flex rounded-xl surface-subtle p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMixMode('mixed')}
              aria-pressed={mixMode === 'mixed'}
              className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                mixMode === 'mixed' ? 'bg-[#E85D4A] text-white' : ''
              }`}
            >
              Trộn cũ & mới
            </button>
            <button
              type="button"
              onClick={() => setMixMode('errors-only')}
              aria-pressed={mixMode === 'errors-only'}
              className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                mixMode === 'errors-only' ? 'bg-[#E85D4A] text-white' : ''
              }`}
            >
              Chỉ lỗi sai
            </button>
          </div>
        </div>
      </div>

      {errors.length === 0 ? (
        <div className="surface-card rounded-3xl p-6 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-[#2F855A] mx-auto" aria-hidden="true" />
          <div className="font-bold text-base">Sổ lỗi sai đang sạch bóng!</div>
          <p className="text-xs sm:text-sm text-muted m-0">
            Khi bạn làm Quiz và có câu sai, câu hỏi kèm giải thích sẽ tự động xuất hiện ở đây.
          </p>
          <button
            type="button"
            onClick={() => navigate({ screen: 'roadmap' })}
            className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2 text-sm cursor-pointer"
          >
            Vào Lộ trình làm Quiz
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {mixMode === 'mixed' && (
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300/60 dark:border-emerald-800 px-4 py-2.5 text-xs text-emerald-900 dark:text-emerald-200">
              Chế độ trộn cũ & mới: Sau khi xem giải thích bên dưới, nhấn “Làm lại Quiz bài này” để xóa lỗi khỏi sổ khi trả lời đúng.
            </div>
          )}
          <ul className="space-y-3 m-0 p-0 list-none">
            {errors.map((err) => (
              <li key={err.questionId} className="surface-card rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-[#E85D4A] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="font-bold text-sm font-jp">{err.prompt}</div>
                  </div>
                  <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                    Sai {err.wrongCount} lần
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-muted pl-6 m-0">{err.explanationVi}</p>
                <div className="pl-6 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate({ screen: 'quiz', lessonId: err.lessonId })}
                    className="surface-subtle rounded-xl px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Làm lại Quiz bài {err.lessonId}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
