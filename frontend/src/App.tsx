import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { OnboardingPage } from './pages/OnboardingPage';
import { PlacementPage } from './pages/PlacementPage';
import { TodayPage } from './pages/TodayPage';
import { RoadmapPage } from './pages/RoadmapPage';

function ScreenPlaceholder({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <section className="surface-card rounded-3xl p-6 space-y-3">
      <h1 className="text-xl font-extrabold">{title}</h1>
      <p className="text-sm text-muted">Màn hình này sẽ được hoàn thiện trong chặng T04.</p>
      <button
        type="button"
        onClick={onBack}
        className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2 text-sm cursor-pointer"
      >
        Quay về Hôm nay
      </button>
    </section>
  );
}

function RouterView() {
  const { route, navigate } = useApp();

  switch (route.screen) {
    case 'onboarding':
      return <OnboardingPage />;
    case 'placement':
      return <PlacementPage />;
    case 'today':
      return <TodayPage />;
    case 'roadmap':
      return <RoadmapPage />;
    default:
      return (
        <ScreenPlaceholder
          title={`Màn hình: ${route.screen}`}
          onBack={() => navigate({ screen: 'today' })}
        />
      );
  }
}

export function App() {
  return (
    <AppProvider>
      <Layout>
        <RouterView />
      </Layout>
    </AppProvider>
  );
}

export default App;
