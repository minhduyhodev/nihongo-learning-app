import { AlertCircle, Gamepad2, Layers } from 'lucide-react';
import { useApp, type ReviewSubTab } from '../context/AppContext';
import { ErrorNotebookPage } from './ErrorNotebookPage';
import { FlashcardPage } from './FlashcardPage';
import { GamesPage } from './GamesPage';

interface ReviewHubPageProps {
  subTab: ReviewSubTab;
}

export function ReviewHubPage({ subTab }: ReviewHubPageProps) {
  const { navigate } = useApp();

  const tabs: Array<{ id: ReviewSubTab; label: string; icon: typeof Layers }> = [
    { id: 'flashcard', label: 'Flashcard SRS', icon: Layers },
    { id: 'errors', label: 'Sổ lỗi sai', icon: AlertCircle },
    { id: 'games', label: 'Trò chơi', icon: Gamepad2 },
  ];

  return (
    <section aria-labelledby="review-hub-heading" className="space-y-5">
      <div>
        <h1 id="review-hub-heading" className="text-2xl font-extrabold m-0">
          Ôn tập thông minh
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1 m-0">
          Ghi nhớ chủ động bằng Flashcard cách quãng, vá lỗ hổng qua Sổ lỗi sai và luyện phản xạ qua Trò chơi.
        </p>
      </div>

      <div role="tablist" aria-label="Công cụ ôn tập" className="grid grid-cols-3 gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`review-tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => navigate({ screen: 'review', subTab: tab.id })}
              className={`rounded-2xl py-2.5 px-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                active
                  ? 'border-[#E85D4A] bg-[#E85D4A] text-white'
                  : 'surface-card hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'flashcard' && <FlashcardPage />}
      {subTab === 'errors' && <ErrorNotebookPage />}
      {subTab === 'games' && <GamesPage />}
    </section>
  );
}
