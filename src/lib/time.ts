import type { TranscriptCue } from '../api/types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

/** 试听起点：start_sec 前 3 秒，且不早于 0。 */
export function playbackStartSec(startSec: number): number {
  return roundToTenth(Math.max(0, startSec - 3));
}

/** 00:12 / 01:05：按整秒向下取整，便于截图核对。 */
export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return String(minutes).padStart(2, '0') + ':' + String(rest).padStart(2, '0');
}

export function formatRange(startSec: number, endSec: number): string {
  return formatClock(startSec) + '–' + formatClock(endSec);
}

/** 框选文字换算为时间轴：按字符位置在段落时长内线性映射。 */
export function offsetsToSeconds(
  cue: TranscriptCue,
  startOffset: number,
  endOffset: number,
): { startSec: number; endSec: number } {
  const total = Math.max(cue.text.length, 1);
  const span = Math.max(cue.endSec - cue.startSec, 0.1);
  const startSec = roundToTenth(cue.startSec + (span * startOffset) / total);
  const endSec = roundToTenth(cue.startSec + (span * endOffset) / total);
  return { startSec, endSec: Math.max(endSec, roundToTenth(startSec + 0.1)) };
}
