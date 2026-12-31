import { Layout } from './components/Layout';
import { AppProvider, useApp } from './context/AppContext';
import { AchievementsPage } from './pages/AchievementsPage';
import { ExamPage } from './pages/ExamPage';
import { KanaPage } from './pages/KanaPage';
import { LessonPage } from './pages/LessonPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { PlacementPage } from './pages/PlacementPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuizPage } from './pages/QuizPage';
import { ReviewHubPage } from './pages/ReviewHubPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { SkillsPage } from './pages/SkillsPage';
import { TodayPage } from './pages/TodayPage';

function RouterView() {
  const { route } = useApp();

  switch (route.screen) {
    case 'onboarding':
      return <OnboardingPage />;
    case 'placement':
      return <PlacementPage />;
    case 'today':
      return <TodayPage />;
    case 'roadmap':
      return <RoadmapPage />;
    case 'kana':
      return <KanaPage lessonId={route.lessonId} />;
    case 'lesson':
      return <LessonPage lessonId={route.lessonId} />;
    case 'skills':
      return <SkillsPage lessonId={route.lessonId} />;
    case 'quiz':
      return <QuizPage lessonId={route.lessonId} />;
    case 'review':
      return <ReviewHubPage subTab={route.subTab} />;
    case 'exam':
      return <ExamPage />;
    case 'achievements':
      return <AchievementsPage />;
    case 'profile':
      return <ProfilePage />;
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
