import type { TranscriptCue } from '../api/types';

export interface TranscriptSelection {
  cueId: string;
  startOffset: number;
  endOffset: number;
  text: string;
}

const ANNOTATION = '[data-annotation]';

function countText(fragment: DocumentFragment): number {
  const walker = document.createTreeWalker(fragment, NodeFilter.SHOW_TEXT);
  let total = 0;
  let node = walker.nextNode();
  while (node) {
    const parent = node.parentElement;
    if (!parent || !parent.closest(ANNOTATION)) {
      total += node.textContent ? node.textContent.length : 0;
    }
    node = walker.nextNode();
  }
  return total;
}

/** 段落中可参与选择的纯文本（跳过来源角标等注解节点）。 */
export function cuePlainText(cueEl: Element): string {
  const walker = document.createTreeWalker(cueEl, NodeFilter.SHOW_TEXT);
  let text = '';
  let node = walker.nextNode();
  while (node) {
    const parent = node.parentElement;
    if (!parent || !parent.closest(ANNOTATION)) {
      text += node.textContent ?? '';
    }
    node = walker.nextNode();
  }
  return text;
}

function offsetOf(cueEl: Element, node: Node, offset: number): number | null {
  const probe = document.createRange();
  probe.selectNodeContents(cueEl);
  try {
    probe.setEnd(node, offset);
  } catch {
    return null;
  }
  return countText(probe.cloneContents());
}

function textRootOf(node: Node): Element | null {
  const element = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  if (!element) return null;
  return element.closest('[data-cue-text]') ?? element.closest('[data-cue-id]');
}

/** 读取当前窗口选区；仅接受落在同一转写段落内的非空选区。 */
export function readSelectionInTranscript(root: Element | null): TranscriptSelection | null {
  if (!root) return null;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  if (!range.toString().trim()) return null;
  const startRoot = textRootOf(range.startContainer);
  const endRoot = textRootOf(range.endContainer);
  if (!startRoot || !endRoot || startRoot !== endRoot) return null;
  if (!root.contains(startRoot)) return null;
  const startOffset = offsetOf(startRoot, range.startContainer, range.startOffset);
  const endOffset = offsetOf(startRoot, range.endContainer, range.endOffset);
  if (startOffset === null || endOffset === null || endOffset <= startOffset) return null;
  const text = cuePlainText(startRoot).slice(startOffset, endOffset);
  if (!text.trim()) return null;
  const cueOwner = startRoot.closest('[data-cue-id]');
  return {
    cueId: cueOwner ? cueOwner.getAttribute('data-cue-id') ?? '' : startRoot.getAttribute('data-cue-id') ?? '',
    startOffset,
    endOffset,
    text,
  };
}

function textNodesOf(cueEl: Element): Text[] {
  const walker = document.createTreeWalker(cueEl, NodeFilter.SHOW_TEXT);
  const list: Text[] = [];
  let node = walker.nextNode();
  while (node) {
    const parent = node.parentElement;
    if (!parent || !parent.closest(ANNOTATION)) list.push(node as Text);
    node = walker.nextNode();
  }
  return list;
}

function pointAt(cueEl: Element, offset: number): { node: Text; offset: number } | null {
  const nodes = textNodesOf(cueEl);
  let remaining = offset;
  for (const node of nodes) {
    const length = node.data.length;
    if (remaining <= length) return { node, offset: remaining };
    remaining -= length;
  }
  const last = nodes[nodes.length - 1];
  return last ? { node: last, offset: last.data.length } : null;
}

/** 按字符偏移在段落 DOM 中构造 Range（供演示场景与“定位到新标红”复用）。 */
export function rangeFromOffsets(cueEl: Element, startOffset: number, endOffset: number): Range | null {
  const start = pointAt(cueEl, startOffset);
  const end = pointAt(cueEl, endOffset);
  if (!start || !end) return null;
  const range = document.createRange();
  range.setStart(start.node, start.offset);
  range.setEnd(end.node, end.offset);
  return range;
}

export function selectRangeInCue(cueEl: Element, startOffset: number, endOffset: number): TranscriptSelection | null {
  const range = rangeFromOffsets(cueEl, startOffset, endOffset);
  if (!range) return null;
  const selection = window.getSelection();
  if (!selection) return null;
  selection.removeAllRanges();
  selection.addRange(range);
  const root = textRootOf(cueEl) ?? cueEl;
  const owner = root.closest('[data-cue-id]') ?? cueEl;
  return {
    cueId: owner.getAttribute('data-cue-id') ?? '',
    startOffset,
    endOffset,
    text: cuePlainText(root).slice(startOffset, endOffset),
  };
}

export function overlapsExisting(
  marks: Array<{ cueId: string; startOffset: number; endOffset: number }>,
  cue: TranscriptCue,
  selection: TranscriptSelection,
): boolean {
  return marks.some(
    (mark) =>
      mark.cueId === cue.id && selection.startOffset < mark.endOffset && mark.startOffset < selection.endOffset,
  );
}
