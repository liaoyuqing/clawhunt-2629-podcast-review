import type { RefObject } from 'react';
import { Button } from 'tdesign-react';
import type { RiskMark, TranscriptCue } from '../api/types';
import type { PlaybackState } from '../hooks/useEpisodePlayer';
import { formatClock, formatRange } from '../lib/time';

interface Props {
  durationSec: number;
  cues: TranscriptCue[];
  activeRisk: RiskMark | null;
  state: PlaybackState;
  audioRef: RefObject<HTMLAudioElement>;
  audioUrl: string;
  onToggle: () => void;
  onPause: () => void;
  onTimeUpdate: () => void;
}

function PlayGlyph({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <rect x="7" y="5" width="3.6" height="14" rx="1" fill="currentColor" />
        <rect x="13.4" y="5" width="3.6" height="14" rx="1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
    </svg>
  );
}

export default function AudioPlayer({
  durationSec,
  cues,
  activeRisk,
  state,
  audioRef,
  audioUrl,
  onToggle,
  onPause,
  onTimeUpdate,
}: Props) {
  const progress = Math.min(100, Math.max(0, (state.positionSec / durationSec) * 100));
  const regionLeft = state.endSec === null ? 0 : (state.fromSec / durationSec) * 100;
  const regionWidth = state.endSec === null ? 0 : ((state.endSec - state.fromSec) / durationSec) * 100;

  return (
    <section className="player" aria-label="标红片段试听播放器">
      <audio
        ref={audioRef}
        className="sr-only"
        data-testid="episode-audio"
        src={audioUrl || undefined}
        preload="metadata"
        onTimeUpdate={onTimeUpdate}
        onEnded={onPause}
      />
      <div className="player-top">
        <Button
          className="player-btn"
          shape="circle"
          theme="primary"
          aria-label={state.playing ? '暂停试听' : '播放 / 继续试听'}
          data-testid="player-toggle"
          onClick={onToggle}
        >
          <PlayGlyph playing={state.playing} />
        </Button>
        <div className="player-main">
          <div className="player-line">
            <span className="player-time" data-testid="player-position" data-playing={String(state.playing)}>
              {formatClock(state.positionSec)}
            </span>
            <span className="player-duration">/ {formatClock(durationSec)}</span>
            <span className="player-state" data-testid="player-state" data-playing={String(state.playing)}>
              {state.playing ? '播放中' : state.riskId ? '已暂停' : '待试听'}
            </span>
          </div>
          <div
            className="player-track"
            role="progressbar"
            aria-label="节目播放进度"
            aria-valuemin={0}
            aria-valuemax={Math.round(durationSec)}
            aria-valuenow={Math.round(state.positionSec)}
          >
            <div className="player-track__filled" style={{ width: progress + '%' }} data-testid="player-progress" />
            {state.endSec !== null && (
              <div
                className="player-track__region"
                data-testid="player-region"
                style={{ left: regionLeft + '%', width: regionWidth + '%' }}
                title={'试听区间 ' + formatRange(state.fromSec, state.endSec)}
              />
            )}
            {cues.map((cue) => (
              <span
                key={cue.id}
                className="player-track__cue"
                style={{ left: (cue.startSec / durationSec) * 100 + '%' }}
                aria-hidden="true"
              />
            ))}
          </div>
          <div className="player-caption" data-testid="player-range">
            {activeRisk && state.endSec !== null ? (
              <>
                播放区间 <b>{formatClock(state.fromSec)}</b> → <b>{formatClock(state.endSec)}</b> · 起点 = start_sec{' '}
                {activeRisk.startSec}s − 3s = {state.fromSec}s，播到 end_sec {activeRisk.endSec}s 自动暂停
              </>
            ) : (
              <>点击右侧任一条标红开始试听：从 start_sec 前 3 秒起播，播到 end_sec 自动暂停。</>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
