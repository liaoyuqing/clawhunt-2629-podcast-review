import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderReviewPage, waitForReviewLoad } from '../test/renderPage';

async function openHandleDialogFor(riskId: string) {
  fireEvent.click(screen.getByTestId('handle-' + riskId));
  await screen.findByText(new RegExp('处理标红 · ' + riskId));
}

describe('AC2：选择「已补授权」但未选授权书时不能提交', () => {
  it('未选授权书时确认按钮禁用、出现必填错误、点击不产生处理结果', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    await openHandleDialogFor('r01');
    fireEvent.click(screen.getByTestId('decision-authorized'));

    const confirm = screen.getByTestId('confirm-decision');
    expect(screen.getByTestId('doc-required')).toHaveTextContent('请选择一份授权书后再确认（必填）');
    expect(confirm).toHaveAttribute('disabled');
    expect(confirm).toHaveClass('t-is-disabled');

    fireEvent.click(confirm);
    expect(screen.getByTestId('open-count')).toHaveTextContent('8');
    expect(screen.getByTestId('authorization-section')).toBeInTheDocument();
    expect(screen.getByTestId('risk-item-r01')).toHaveAttribute('data-status', 'open');
  });

  it('选中一份授权书后按钮可用，确认后写入授权书且 open 数减 1', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    await openHandleDialogFor('r01');
    fireEvent.click(screen.getByTestId('decision-authorized'));
    const confirm = screen.getByTestId('confirm-decision');
    expect(confirm).toHaveAttribute('disabled');
    expect(confirm).toHaveClass('t-is-disabled');

    fireEvent.click(screen.getByRole('radio', { name: /背景音乐商用授权书/ }));
    expect(screen.queryByTestId('doc-required')).not.toBeInTheDocument();

    // disabled 的 TDesign Button 渲染为 div，启用后节点切换为 button，需重新取引用
    const enabledConfirm = screen.getByTestId('confirm-decision');
    expect(enabledConfirm).not.toHaveAttribute('disabled');
    expect(enabledConfirm).toHaveClass('t-button--variant-base');
    fireEvent.click(enabledConfirm);

    await waitFor(() => expect(screen.getByTestId('open-count')).toHaveTextContent('7'));
    const item = screen.getByTestId('risk-item-r01');
    expect(item).toHaveAttribute('data-status', 'authorized');
    expect(item).toHaveTextContent('已补授权');
    expect(item).toHaveTextContent('《背景音乐商用授权书》');
  });
});