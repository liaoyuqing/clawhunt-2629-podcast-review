import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { RiskMark, TranscriptCue } from '../api/types';
import { RISK_META, SOURCE_LABEL } from '../lib/riskMeta';
import { readSelectionInTranscript, type TranscriptSelection } from '../lib/selection';
import { formatClock, formatRange } from '../lib/time';
import RiskLegend from './RiskLegend';

interface Props {
  cues: TranscriptCue[];
  risks: RiskMark[];
  activeRiskId: string | null;
  onActivateRisk: (risk: RiskMark) => void;
  onSelectText: (selection: TranscriptSelection) => void;
}

function renderCueText(cue: TranscriptCue, risks: RiskMark[], activeRiskId: string | null, onActivate: (r: RiskMark) => void): ReactNode {
  const marks = risks
    .filter((risk) => risk.cueId === cue.id && risk.endOffset > risk.startOffset)
    .sort((a, b) => a.startOffset - b.startOffset);
  const nodes: ReactNode[] = [];
  let cursor = 0;
  for (const risk of marks) {
    const start = Math.max(cursor, risk.startOffset);
    if (start > cursor) {
      nodes.push(cue.text.slice(cursor, start));
    }
    const end = Math.max(start, Math.min(risk.endOffset, cue.text.length));
    const meta = RISK_META[risk.riskType];
    const active = risk.id === activeRiskId;
    nodes.push(
      <mark
        key={risk.id}
        className={'risk-mark' + (active ? ' is-active' : '')}
        data-risk-id={risk.id}
        data-risk-type={risk.riskType}
        data-source={risk.source}
        data-status={risk.status}
        data-color={meta.bg}
        style={{
          background: meta.bg,
          boxShadow: active ? undefined : 'inset 0 -2px 0 ' + meta.accent,
        }}
        title={meta.label + ' · ' + SOURCE_LABEL[risk.source] + ' · ' + formatRange(risk.startSec, risk.endSec)}
        aria-label={meta.label + '，来源 ' + SOURCE_LABEL[risk.source] + '，' + formatRange(risk.startSec, risk.endSec)}
        onClick={(event) => {
          event.stopPropagation();
          onActivate(risk);
        }}
      >
        {cue.text.slice(start, end)}
        <sup className="risk-mark__source" data-annotation="source" style={{ background: meta.accent }}>
          {risk.source === 'ai' ? 'AI 草稿' : '员工'}
        </sup>
      </mark>,
    );
    cursor = end;
  }
  if (cursor < cue.text.length) {
    nodes.push(cue.text.slice(cursor));
  }
  return nodes;
}

export default function TranscriptPanel({ cues, risks, activeRiskId, onActivateRisk, onSelectText }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeRiskId) return;
    const target = rootRef.current?.querySelector('[data-risk-id="' + activeRiskId + '"]');
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [activeRiskId]);

  const handleMouseUp = () => {
    const selection = readSelectionInTranscript(rootRef.current);
    if (selection) onSelectText(selection);
  };

  return (
    <section className="panel" aria-label="转写稿与试听">
      <header className="panel-head">
        <div className="panel-title">
          <span className="dot" />
          转写稿
          <span className="panel-meta">{cues.length} 段 · 标红按 risk_type 上色，角标为来源</span>
        </div>
        <RiskLegend />
      </header>
      <div className="panel-body" ref={rootRef} onMouseUp={handleMouseUp} data-testid="transcript">
        <div className="transcript">
          {cues.map((cue) => (
            <article
              className="cue"
              key={cue.id}
              data-cue-id={cue.id}
              data-testid={'cue-' + cue.id}
              data-active={risks.some((r) => r.id === activeRiskId && r.cueId === cue.id) ? 'true' : 'false'}
            >
              <div className="cue__time">{formatClock(cue.startSec)}</div>
              <div>
                <div className="cue__speaker" data-speaker={cue.speaker}>
                  <span className="avatar">{cue.speaker === '主持人' ? '主' : '宾'}</span>
                  {cue.speaker}
                  <span style={{ color: '#98a2b3', fontWeight: 400, fontSize: 11 }}>
                    {formatRange(cue.startSec, cue.endSec)}
                  </span>
                </div>
                <p className="cue__text" data-cue-text={cue.id} style={{ margin: 0 }}>
                  {renderCueText(cue, risks, activeRiskId, onActivateRisk)}
                </p>
              </div>
            </article>
          ))}
          <div className="transcript-tip">
            <b>手动新增标红：</b>用鼠标框选任意一段转写文字，松开后弹出「新增标红」，选择 risk_type 即可加入右侧队列，
            来源记为「员工」。
          </div>
        </div>
      </div>
    </section>
  );
}
