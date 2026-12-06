import { useState } from 'react';
import { Button, Dialog, Textarea } from 'tdesign-react';
import type { AuthorizationDoc, RiskDecision, RiskMark } from '../api/types';
import { DECISION_OPTIONS, RISK_META, SOURCE_LABEL } from '../lib/riskMeta';
import { formatRange } from '../lib/time';

export interface HandleDecisionPayload {
  decision: RiskDecision;
  authorizationId?: string;
  note?: string;
}

interface Props {
  risk: RiskMark | null;
  docs: AuthorizationDoc[];
  saving: boolean;
  initialDecision?: RiskDecision | null;
  onCancel: () => void;
  onConfirm: (payload: HandleDecisionPayload) => void;
}

export default function HandleRiskDialog({ risk, docs, saving, initialDecision, onCancel, onConfirm }: Props) {
  const [decision, setDecision] = useState<RiskDecision | null>(initialDecision ?? null);
  const [docId, setDocId] = useState('');
  const [note, setNote] = useState('');

  if (!risk) return null;
  const meta = RISK_META[risk.riskType];
  const needDoc = decision === 'authorized' && !docId;
  const needNote = decision === 'false_positive' && note.trim().length < 5;
  const canConfirm =
    !saving &&
    (decision === 'deleted' || (decision === 'authorized' && Boolean(docId)) || (decision === 'false_positive' && note.trim().length >= 5));

  const footer = (
    <div className="dlg-footer">
      <span className="dlg-footer__note">
        {decision === 'authorized'
          ? '已补授权必须绑定一份授权书，未选择时不能确认。'
          : decision === 'false_positive'
            ? '误报必须填写说明（不少于 5 个字）。'
            : '处理结论会写入复核记录，不会修改节目音频。'}
      </span>
      <span style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" onClick={onCancel} data-testid="cancel-decision">
          取消
        </Button>
        <Button
          theme="primary"
          disabled={!canConfirm}
          loading={saving}
          data-testid="confirm-decision"
          onClick={() => {
            if (!canConfirm || !decision) return;
            onConfirm({ decision, authorizationId: decision === 'authorized' ? docId : undefined, note: decision === 'false_positive' ? note.trim() : undefined });
          }}
        >
          确认处理
        </Button>
      </span>
    </div>
  );

  return (
    <Dialog
      visible
      width={640}
      header={'处理标红 · ' + risk.id + ' · ' + meta.label}
      footer={footer}
      onClose={onCancel}
    >
      <div className="dlg-quote" data-testid="handle-quote">
        <div className="dlg-quote__meta">
          <span className="pill" style={{ background: meta.softBg, color: meta.accent }}>
            {meta.label}
          </span>
          <span className={'pill pill--source-' + risk.source}>{SOURCE_LABEL[risk.source]}</span>
          <span>{formatRange(risk.startSec, risk.endSec)}</span>
          <span>转写段落 {risk.cueId}</span>
        </div>
        <div>「{risk.quote}」</div>
      </div>

      <div className="dlg-label">
        处理方式 <span className="req">*</span>
      </div>
      <div role="radiogroup" aria-label="处理方式" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {DECISION_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={decision === option.value}
            data-testid={'decision-' + option.value}
            className={'doc-option' + (decision === option.value ? ' is-checked' : '')}
            onClick={() => setDecision(option.value)}
          >
            <span
              aria-hidden="true"
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                border: '1.5px solid ' + (decision === option.value ? '#0052d9' : '#d0d5dd'),
                display: 'grid',
                placeItems: 'center',
                marginTop: 2,
                flexShrink: 0,
              }}
            >
              {decision === option.value && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#0052d9' }} />}
            </span>
            <span>
              <span className="doc-option__title">{option.label}</span>
              <span className="doc-option__meta">{option.hint}</span>
            </span>
          </button>
        ))}
      </div>

      {decision === 'authorized' && (
        <div className="dlg-section" data-testid="authorization-section">
          <div className="dlg-label">
            选择授权书 <span className="req">*</span>
          </div>
          <div role="radiogroup" aria-label="授权书">
            {docs.map((doc) => (
              <label
                key={doc.id}
                className={'doc-option' + (docId === doc.id ? ' is-checked' : '')}
                data-testid={'doc-' + doc.id}
              >
                <input
                  type="radio"
                  name="authorization-doc"
                  value={doc.id}
                  checked={docId === doc.id}
                  onChange={() => setDocId(doc.id)}
                  style={{ marginTop: 3, accentColor: '#0052d9' }}
                />
                <span>
                  <span className="doc-option__title">{doc.title}</span>
                  <span className="doc-option__meta">
                    {doc.signedAt} · {doc.scope}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {needDoc && (
            <div className="field-error" data-testid="doc-required">
              请选择一份授权书后再确认（必填）
            </div>
          )}
        </div>
      )}

      {decision === 'false_positive' && (
        <div className="dlg-section" data-testid="false-positive-section">
          <div className="dlg-label">
            误报说明 <span className="req">*</span>
          </div>
          <div className="dlg-hint">说明为什么这是误报，例如「此处为转述第三方观点，已与嘉宾确认无需处理」</div>
          <Textarea
            value={note}
            rows={3}
            maxlength={200}
            onChange={(value) => setNote(String(value))}
            data-testid="false-positive-note"
          />
          <div className="field-error" data-testid="note-hint" style={{ color: needNote ? '#d92d20' : '#667085' }}>
            {needNote ? '请填写误报说明（不少于 5 个字）' : '已填写 ' + note.trim().length + ' 个字'}
          </div>
        </div>
      )}

      {decision === 'deleted' && (
        <div className="dlg-section">
          <div className="dlg-note" data-testid="deleted-hint" style={{ fontSize: 12, color: '#667085', background: '#f8f9fc', borderRadius: 8, padding: '8px 12px' }}>
            已确认该片段从剪辑稿移除；复核记录会同步给剪辑同事，节目不会因此自动修改。
          </div>
        </div>
      )}
    </Dialog>
  );
}
