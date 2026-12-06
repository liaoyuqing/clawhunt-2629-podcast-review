import { describe, expect, it } from 'vitest';
import { cuePlainText, rangeFromOffsets, readSelectionInTranscript } from './selection';

function setupTranscript() {
  document.body.innerHTML =
    '<div id="root">' +
    '<article data-cue-id="c1"><p class="text" data-cue-text="c1">今天先填满再说' +
    '<mark>风险<sup data-annotation="source">AI 草稿</sup></mark>结束</p></article>' +
    '<article data-cue-id="c2"><p class="text" data-cue-text="c2">第二段内容</p></article>' +
    '</div>';
  return document.getElementById('root') as HTMLElement;
}

function selectRange(node: Element, start: number, end: number) {
  const range = rangeFromOffsets(node, start, end);
  expect(range).not.toBeNull();
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range as Range);
}

describe('转写稿框选换算', () => {
  it('读取段落纯文本时跳过来源角标', () => {
    setupTranscript();
    const paragraph = document.querySelector('[data-cue-id="c1"] .text') as HTMLElement;
    expect(cuePlainText(paragraph)).toBe('今天先填满再说风险结束');
  });

  it('同一段内的选区能换算成字符偏移与文本', () => {
    const root = setupTranscript();
    const paragraph = document.querySelector('[data-cue-id="c1"] .text') as HTMLElement;
    selectRange(paragraph, 2, 7);
    expect(readSelectionInTranscript(root)).toEqual({
      cueId: 'c1',
      startOffset: 2,
      endOffset: 7,
      text: '先填满再说',
    });
  });

  it('跨段选区被拒绝', () => {
    const root = setupTranscript();
    const first = document.querySelector('[data-cue-id="c1"] .text') as HTMLElement;
    const second = document.querySelector('[data-cue-id="c2"] .text') as HTMLElement;
    const range = document.createRange();
    range.setStart(first.firstChild as Text, 1);
    range.setEnd(second.firstChild as Text, 2);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    expect(readSelectionInTranscript(root)).toBeNull();
  });
});
