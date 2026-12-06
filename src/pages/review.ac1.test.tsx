import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { audioElement, renderReviewPage, waitForReviewLoad } from '../test/renderPage';
import { formatClock } from '../lib/time';

describe('AC1：点击标红条目后播放器从 start_sec 前 3 秒开始播放', () => {
  beforeEach(() => {
    vi.mocked(window.HTMLMediaElement.prototype.play).mockClear();
    vi.mocked(window.HTMLMediaElement.prototype.pause).mockClear();
  });

  it('r01（start_sec 15s）定位到 12s、进入播放态并高亮条目标题', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    fireEvent.click(screen.getByTestId('risk-play-r01'));

    expect(audioElement().currentTime).toBe(12);
    expect(window.HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(screen.getByTestId('player-position')).toHaveTextContent('00:12');
    expect(screen.getByTestId('player-position')).toHaveAttribute('data-playing', 'true');
    expect(screen.getByTestId('player-state').textContent).toBe('播放中');
    expect(screen.getByTestId('player-range')).toHaveTextContent('start_sec 15s − 3s = 12s');
    expect(screen.getByTestId('player-range')).toHaveTextContent('end_sec 18s');
    expect(screen.getByTestId('risk-item-r01')).toHaveClass('is-active');
  });

  it('换成其他条目时同样从 start_sec 前 3 秒起播（两条不同位置）', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    fireEvent.click(screen.getByTestId('risk-play-r02'));
    expect(audioElement().currentTime).toBe(58);
    expect(formatClock(58)).toBe('00:58');
    expect(screen.getByTestId('player-position')).toHaveTextContent('00:58');

    fireEvent.click(screen.getByTestId('risk-play-r07'));
    expect(audioElement().currentTime).toBe(397);
    expect(screen.getByTestId('player-position')).toHaveTextContent('06:37');
    expect(screen.getByTestId('risk-item-r07')).toHaveClass('is-active');
    expect(screen.getByTestId('risk-item-r01')).not.toHaveClass('is-active');
  });

  it('播放到 end_sec 时自动暂停（r01：12s → 18s）', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    fireEvent.click(screen.getByTestId('risk-play-r01'));
    const audio = audioElement();

    audio.currentTime = 17.6;
    fireEvent.timeUpdate(audio);
    expect(screen.getByTestId('player-position')).toHaveTextContent('00:17');
    expect(screen.getByTestId('player-position')).toHaveAttribute('data-playing', 'true');

    audio.currentTime = 18;
    fireEvent.timeUpdate(audio);
    expect(screen.getByTestId('player-position')).toHaveTextContent('00:18');
    expect(screen.getByTestId('player-position')).toHaveAttribute('data-playing', 'false');
    expect(window.HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });

  it('播放器标签页可在待试听 / 播放中 / 已暂停之间切换', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    const state = () => screen.getByTestId('player-state').textContent;
    expect(state()).toBe('待试听');

    fireEvent.click(screen.getByTestId('risk-play-r01'));
    expect(state()).toBe('播放中');

    fireEvent.click(screen.getByTestId('player-toggle'));
    expect(state()).toBe('已暂停');
    expect(window.HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });
});
