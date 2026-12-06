import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { openCountText, renderReviewPage, waitForReviewLoad } from '../test/renderPage';

const RISK_IDS = ['r01', 'r02', 'r03', 'r04', 'r05', 'r06', 'r07', 'r08'];

describe('AC3：open 数为 0 后才出现「提交下一步」按钮', () => {
  it('初始 8 条待处理时没有提交按钮，处理完全部后按钮出现并可提交', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    expect(openCountText()).toBe('8');
    expect(screen.queryByTestId('submit-next')).not.toBeInTheDocument();
    expect(screen.getByTestId('submit-blocked-hint')).toHaveTextContent('还有 8 条标红待处理');

    for (let index = 0; index < RISK_IDS.length; index += 1) {
      const id = RISK_IDS[index];
      fireEvent.click(screen.getByTestId('handle-' + id));
      fireEvent.click(await screen.findByTestId('decision-deleted'));
      fireEvent.click(screen.getByTestId('confirm-decision'));
      await waitFor(() => expect(openCountText()).toBe(String(7 - index)));
    }

    expect(openCountText()).toBe('0');
    const submit = screen.getByTestId('submit-next');
    expect(submit).toBeInTheDocument();
    expect(screen.queryByTestId('submit-blocked-hint')).not.toBeInTheDocument();

    fireEvent.click(submit);
    const result = await screen.findByTestId('submit-result', {}, { timeout: 5000 });
    expect(result).toHaveTextContent('已提交下一步');
    expect(result).toHaveTextContent('RV-ep-test-01');
  }, 40000);

  it('处理好 1 条后按钮仍不出现，open 数同步为 7', async () => {
    renderReviewPage();
    await waitForReviewLoad();

    fireEvent.click(screen.getByTestId('handle-r01'));
    fireEvent.click(await screen.findByTestId('decision-deleted'));
    fireEvent.click(screen.getByTestId('confirm-decision'));
    await waitFor(() => expect(openCountText()).toBe('7'));

    expect(screen.queryByTestId('submit-next')).not.toBeInTheDocument();
    expect(screen.getByTestId('submit-blocked-hint')).toHaveTextContent('还有 7 条标红待处理');
  });
});
