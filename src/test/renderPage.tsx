import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PodcastReviewPage from '../pages/PodcastReviewPage';

export function renderReviewPage(entry = '/podcast/episodes/ep-test/review') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/podcast/episodes/:id/review" element={<PodcastReviewPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

export async function waitForReviewLoad() {
  await screen.findByTestId('risk-item-r01', {}, { timeout: 8000 });
}

export function audioElement(): HTMLAudioElement {
  return screen.getByTestId('episode-audio') as HTMLAudioElement;
}

export function openCountText(): string {
  return screen.getByTestId('open-count').textContent ?? '';
}
