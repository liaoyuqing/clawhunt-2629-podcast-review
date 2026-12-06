import { useMemo, useState } from 'react';
import { Button, Dialog } from 'tdesign-react';
import type { RiskMark, RiskType, TranscriptCue } from '../api/types';
import { RISK_META, RISK_TYPE_ORDER } from '../lib/riskMeta';
import { overlapsExisting, type TranscriptSelection } from '../lib/selection';
import { formatRange } from '../lib/time';

export interface ManualRiskDraft {
  selection: TranscriptSelection;
  cue: TranscriptCue;
  startSec: number;
  endSec: number;
}

interface Props {
  draft: ManualRiskDraft | null;
  risks: RiskMark[];
  onCancel: () => void;
  onConfirm: (riskType: RiskType) => void;
}

export default function ManualRiskDialog({ draft, risks, onCancel, onConfirm }: Props) {
  const [riskType, setRiskType] = useState<RiskType>('privacy');

  const overlap = useMemo(() => {
    if (!draft) return false;
    return overlapsExisting(risks, draft.cue, draft.selection);
  }, [draft, risks]);

  if (!draft) return null;

  const footer = (
    <div className="dlg-footer">
      <span className="dlg-footer__note">新增标红来源记为「员工」，与 AI 标红一同进入复核队列。</span>
      <span style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" onClick={onCancel} data-testid="cancel-manual">
          取消
        </Button>
        <Button theme="primary" disabled={overlap} data-testid="confirm-manual" onClick={() => onConfirm(riskType)}>
          新增标红
        </Button>
      </span>
    </div>
  );

  return (
    <Dialog visible width={600} header="新增标红（员工框选）" footer={footer} onClose={onCancel}>
      <div className="dlg-quote" data-testid="manual-quote">
        <div className="dlg-quote__meta">
          <span>{draft.cue.speaker}</span>
          <span>转写段落 {draft.cue.id}</span>
          <span>{formatRange(draft.startSec, draft.endSec)}</span>
        </div>
        <div>「{draft.selection.text}」</div>
      </div>

      <div className="dlg-label">
        risk_type <span className="req">*</span>
      </div>
      <div className="type-options" role="radiogroup" aria-label="标红类型">
        {RISK_TYPE_ORDER.map((type) => (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={riskType === type}
            data-testid={'manual-type-' + type}
            className={'type-option' + (riskType === type ? ' is-checked' : '')}
            onClick={() => setRiskType(type)}
          >
            <span className="type-option__swatch" style={{ background: RISK_META[type].bg, border: '1px solid ' + RISK_META[type].accent }} />
            {RISK_META[type].label}
          </button>
        ))}
      </div>

      <div className="draft-range">
        <span>
          时间轴：<b>{formatRange(draft.startSec, draft.endSec)}</b>
        </span>
        <span>
          字符位置：<b>{draft.selection.startOffset}</b> → <b>{draft.selection.endOffset}</b>
        </span>
      </div>

      {overlap && (
        <div className="field-error" data-testid="manual-overlap">
          所选范围与已有标红重叠，请取消后重新框选。
        </div>
      )}
    </Dialog>
  );
}
