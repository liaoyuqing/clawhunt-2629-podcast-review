import { describe, expect, it } from 'vitest';
import { formatClock, formatRange, offsetsToSeconds, playbackStartSec } from './time';
import type { TranscriptCue } from '../api/types';

const cue: TranscriptCue = {
  id: 'c-test',
  speaker: '嘉宾',
  text: '零一二三四五六七八九',
  startSec: 100,
  endSec: 120,
};

describe('播放时间换算', () => {
  it('试听起点为 start_sec 前 3 秒', () => {
    expect(playbackStartSec(15)).toBe(12);
    expect(playbackStartSec(61)).toBe(58);
    expect(playbackStartSec(400)).toBe(397);
  });

  it('起点不早于 0', () => {
    expect(playbackStartSec(2.5)).toBe(0);
    expect(playbackStartSec(0)).toBe(0);
  });

  it('按 mm:ss 展示并保留一位小数参与运算', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(12)).toBe('00:12');
    expect(formatClock(72)).toBe('01:12');
    expect(formatClock(397)).toBe('06:37');
    expect(formatClock(16.9)).toBe('00:16');
    expect(formatRange(12, 18)).toBe('00:12–00:18');
  });

  it('框选字符位置线性映射到段落时长', () => {
    const mapped = offsetsToSeconds(cue, 0, 10);
    expect(mapped.startSec).toBe(100);
    expect(mapped.endSec).toBe(120);
    const middle = offsetsToSeconds(cue, 5, 10);
    expect(middle.startSec).toBe(110);
    expect(middle.endSec).toBe(120);
  });
});
