import { useCallback, useRef, useState, type RefObject } from 'react';
import type { RiskMark } from '../api/types';
import { playbackStartSec, roundToTenth } from '../lib/time';

export interface PlaybackState {
  riskId: string | null;
  fromSec: number;
  endSec: number | null;
  positionSec: number;
  playing: boolean;
}

const IDLE: PlaybackState = {
  riskId: null,
  fromSec: 0,
  endSec: null,
  positionSec: 0,
  playing: false,
};

/**
 * 试听控制器：定位到 start_sec 前 3 秒开始播放，到 end_sec 自动暂停。
 * 音频元素由页面持有，便于测试时直接断言 currentTime。
 */
export function useEpisodePlayer(audioRef: RefObject<HTMLAudioElement>) {
  const [state, setState] = useState<PlaybackState>(IDLE);
  const endRef = useRef<number | null>(null);

  const playRisk = useCallback(
    (risk: RiskMark) => {
      const from = playbackStartSec(risk.startSec);
      endRef.current = risk.endSec;
      const audio = audioRef.current;
      if (audio) {
        try {
          audio.currentTime = from;
        } catch {
          /* 音频元数据未就绪时忽略，位置仍以状态为准 */
        }
        const played = audio.play();
        if (played && typeof played.catch === 'function') {
          played.catch(() => undefined);
        }
      }
      setState({
        riskId: risk.id,
        fromSec: from,
        endSec: risk.endSec,
        positionSec: from,
        playing: true,
      });
    },
    [audioRef],
  );

  const handleTimeUpdate = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const position = roundToTenth(audio.currentTime);
    const end = endRef.current;
    if (end !== null && position >= end) {
      audio.pause();
      try {
        audio.currentTime = end;
      } catch {
        /* 忽略 */
      }
      endRef.current = null;
      setState((prev) => ({ ...prev, positionSec: end, playing: false }));
      return;
    }
    setState((prev) => ({ ...prev, positionSec: position }));
  }, [audioRef]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    endRef.current = null;
    setState((prev) => ({ ...prev, playing: false }));
  }, [audioRef]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (state.playing) {
      pause();
      return;
    }
    if (audio) {
      const played = audio.play();
      if (played && typeof played.catch === 'function') {
        played.catch(() => undefined);
      }
    }
    setState((prev) => ({ ...prev, playing: true }));
  }, [audioRef, pause, state.playing]);

  return { state, playRisk, handleTimeUpdate, pause, toggle };
}
