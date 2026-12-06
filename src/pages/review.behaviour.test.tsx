import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderReviewPage, waitForReviewLoad } from '../test/renderPage';
import { cuePlainText, rangeFromOffsets } from '../lib/selection';

function noteTextarea(): HTMLTextAreaElement {
  const host = screen.getByTestId('false-positive-note');
  const node = host.tagName === 'TEXTAREA' ? host : host.querySelector('textarea');
  if (!node) throw new Error('未找到误报说明输入框');
  return node as HTMLTextAreaElement;
}

describe('页面其余显性要求', () => {
  it('固定提示 AI 标红仅供参考，需员工复核，并说明不发送、不改节目、不计算金额', async () => {
    renderReviewPage();
    await waitForReviewLoad();
    const notice = screen.getByTestId('ai-notice');
    expect(notice).toHaveTextContent('AI 标红仅供参考，需员工复核');
    expect(notice).toHaveTextContent('不直接对外发送');
    expect(notice).toHaveTextContent('不会自动修改节目');
    expect(notice).toHaveTextContent('AI 不计算金额');
  });

  it('8 条标红按 risk_type 使用 5 种底色，并标注 AI 草稿 / 员工来源', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    const marks = Array.from(document.querySelectorAll('mark.risk-mark'));
    expect(marks).toHaveLength(8);
    const colors = new Set(marks.map((mark) => mark.getAttribute('data-color')));
    expect(colors.size).toBe(5);
    expect(document.querySelectorAll('mark.risk-mark[data-source="ai"]')).toHaveLength(5);
    expect(document.querySelectorAll('mark.risk-mark[data-source="employee"]')).toHaveLength(3);
    expect(screen.getByTestId('legend-privacy')).toHaveTextContent('隐私信息');
    expect(screen.getAllByTestId('risk-item-r01')[0]).toHaveTextContent('AI 草稿');
    expect(screen.getAllByTestId('risk-item-r03')[0]).toHaveTextContent('员工');
  });

  it('误报必须填写说明，填够 5 个字后才能确认', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    fireEvent.click(screen.getByTestId('handle-r03'));
    fireEvent.click(await screen.findByTestId('decision-false_positive'));

    const confirm = screen.getByTestId('confirm-decision');
    expect(confirm).toHaveAttribute('disabled');
    expect(screen.getByTestId('note-hint')).toHaveTextContent('请填写误报说明（不少于 5 个字）');

    fireEvent.change(noteTextarea(), { target: { value: '转述观点' } });
    expect(confirm).toHaveAttribute('disabled');

    fireEvent.change(noteTextarea(), { target: { value: '转述第三方观点，无需处理' } });
    const enabledConfirm = screen.getByTestId('confirm-decision');
    expect(enabledConfirm).not.toHaveAttribute('disabled');
    fireEvent.click(enabledConfirm);

    await waitFor(() => expect(screen.getByTestId('risk-item-r03')).toHaveAttribute('data-status', 'false_positive'));
    expect(screen.getByTestId('risk-item-r03')).toHaveTextContent('转述第三方观点');
  });

  it('员工框选转写文本可手动新增标红，来源记为员工', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    const cue = screen.getByTestId('cue-c03');
    const paragraph = cue.querySelector('.cue__text') as HTMLElement;
    const plain = cuePlainText(paragraph);
    const phrase = '先填满再说';
    const start = plain.indexOf(phrase);
    expect(start).toBeGreaterThan(-1);

    const range = rangeFromOffsets(paragraph, start, start + phrase.length);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range as Range);
    fireEvent.mouseUp(screen.getByTestId('transcript'));

    const quote = await screen.findByTestId('manual-quote');
    expect(quote).toHaveTextContent(phrase);
    fireEvent.click(screen.getByTestId('manual-type-compliance'));
    fireEvent.click(screen.getByTestId('confirm-manual'));

    await waitFor(() => expect(screen.getByTestId('open-count')).toHaveTextContent('9'));
    const added = document.querySelector('mark.risk-mark[data-source="employee"][data-risk-type="compliance"]');
    expect(added).not.toBeNull();
    expect(added).toHaveTextContent(phrase);
    expect(screen.getByTestId('toast')).toHaveTextContent('已新增员工标红');
  });

  it('每条标红都给出 start_sec 前 3 秒的试听起点文案', async () => {
    renderReviewPage();
    await waitForReviewLoad();
    expect(screen.getByTestId('risk-item-r01')).toHaveTextContent('从 00:12 开始试听（start_sec 15s − 3s）');
    expect(screen.getByTestId('risk-item-r08')).toHaveTextContent('从 06:55 开始试听（start_sec 418s − 3s）');
  });
});