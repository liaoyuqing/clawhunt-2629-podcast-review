import type { TranscriptCue } from '../api/types';

const SAMPLE_RATE = 8000;

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i += 1) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

/**
 * 本地合成一段 8kHz / 8bit 的 WAV：静音底噪 + 说话时段的双音提示。
 * 不发任何网络请求，离线可播；仅用于让试听行为可被真实观察与录屏。
 */
export function createMockAudioUrl(durationSec: number, cues: TranscriptCue[]): string {
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function' || typeof Blob === 'undefined') {
    return '';
  }
  const totalSamples = Math.ceil(durationSec * SAMPLE_RATE);
  const buffer = new ArrayBuffer(44 + totalSamples);
  const view = new DataView(buffer);
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + totalSamples, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, totalSamples, true);

  const data = new Uint8Array(buffer, 44);
  data.fill(128);
  for (const cue of cues) {
    const from = Math.max(0, Math.floor(cue.startSec * SAMPLE_RATE));
    const to = Math.min(totalSamples, Math.floor(cue.endSec * SAMPLE_RATE));
    const base = cue.speaker === '主持人' ? 196 : 262;
    for (let i = from; i < to; i += 1) {
      const t = (i - from) / SAMPLE_RATE;
      const fade = Math.min(1, t / 0.08, (to - i) / SAMPLE_RATE / 0.08);
      const envelope = Math.max(0, fade);
      const sample = Math.sin(2 * Math.PI * base * t) * 0.18 + Math.sin(2 * Math.PI * base * 1.5 * t) * 0.08;
      data[i] = Math.round(128 + sample * 60 * envelope);
    }
  }
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}
