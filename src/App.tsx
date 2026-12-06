import { Navigate, Route, Routes } from 'react-router-dom';
import PodcastReviewPage from './pages/PodcastReviewPage';

export default function App() {
  return (
    <Routes>
      <Route path="/podcast/episodes/:id/review" element={<PodcastReviewPage />} />
      <Route path="*" element={<Navigate to="/podcast/episodes/ep-2026-1118/review" replace />} />
    </Routes>
  );
}
