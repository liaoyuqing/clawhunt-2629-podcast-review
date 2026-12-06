import { Button } from 'tdesign-react';
import type { SubmitReviewResult } from '../api/types';
import { formatClock } from '../lib/time';

interface Props {
  episodeId: string;
  title: string;
  guest: string;
  recordedAt: string;
  durationSec: number;
  openCount: number;
  submitState: 'idle' | 'submitting' | 'done';
  submitResult: SubmitReviewResult | null;
  onSubmit: () => void;
  onReset: () => void;
}

export default function ReviewHeader({
  episodeId,
  title,
  guest,
  recordedAt,
  durationSec,
  openCount,
  submitState,
  submitResult,
  onSubmit,
  onReset,
}: Props) {
  return (
    <header className="page-head">
      <div>
        <div className="crumb">
          <span>会员空间平台</span>
          <span>/</span>
          <span>内容工作台</span>
          <span>/</span>
          <strong>创始人播客栏目</strong>
          <span>/</span>
          <span>复核</span>
          <Button size="small" variant="text" data-testid="reset-demo" onClick={onReset} style={{ marginLeft: 4 }}>
            重置演示数据
          </Button>
        </div>
        <h1 className="page-title">{title}</h1>
        <div className="page-sub">
          <span>
            工单 <b>{episodeId}</b>
          </span>
          <span>
            嘉宾 <b>{guest}</b>
          </span>
          <span>
            录制 <b>{recordedAt}</b>
          </span>
          <span>
            时长 <b>{formatClock(durationSec)}</b>
          </span>
          <span>
            接口 <b>本地 mock</b>
          </span>
        </div>
      </div>
      <div className="head-right">
        <div className="open-counter" data-testid="open-counter">
          <span className="open-counter__value" data-testid="open-count" data-zero={String(openCount === 0)}>
            {openCount}
          </span>
          <span className="open-counter__label">
            条
            <br />
            待处理
          </span>
        </div>
        <div className="submit-slot">
          {submitState === 'done' && submitResult ? (
            <div className="submit-done" data-testid="submit-result">
              <span aria-hidden="true">✓</span>
              <span>
                已提交下一步（{submitResult.nextStep}）
                <br />
                复核单 {submitResult.ticket}
              </span>
            </div>
          ) : openCount === 0 ? (
            <>
              <Button
                theme="primary"
                size="large"
                data-testid="submit-next"
                loading={submitState === 'submitting'}
                onClick={onSubmit}
              >
                提交下一步
              </Button>
              <span className="submit-hint">待处理为 0，可提交复核结果</span>
            </>
          ) : (
            <>
              <span className="submit-hint" data-testid="submit-blocked-hint">
                还有 {openCount} 条标红待处理
                <br />
                处理完才出现「提交下一步」
              </span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
