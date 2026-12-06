import { useMemo, useState } from 'react';
import { Button } from 'tdesign-react';
import type { CSSProperties } from 'react';
import type { RiskMark } from '../api/types';
import { RISK_META, SOURCE_LABEL, STATUS_LABEL } from '../lib/riskMeta';
import { formatClock, formatRange, playbackStartSec } from '../lib/time';

interface Props {
  risks: RiskMark[];
  activeRiskId: string | null;
  onActivate: (risk: RiskMark) => void;
  onHandle: (risk: RiskMark) => void;
}

type Filter = 'all' | 'open' | 'handled';

export default function RiskListPanel({ risks, activeRiskId, onActivate, onHandle }: Props) {
  const [filter, setFilter] = useState<Filter>('all');

  const counts = useMemo(
    () => ({
      all: risks.length,
      open: risks.filter((risk) => risk.status === 'open').length,
      handled: risks.filter((risk) => risk.status !== 'open').length,
    }),
    [risks],
  );

  const visible = useMemo(() => {
    const sorted = [...risks].sort((a, b) => a.startSec - b.startSec);
    if (filter === 'open') return sorted.filter((risk) => risk.status === 'open');
    if (filter === 'handled') return sorted.filter((risk) => risk.status !== 'open');
    return sorted;
  }, [risks, filter]);

  const filters: Array<{ key: Filter; label: string; count: number }> = [
    { key: 'all', label: '全部', count: counts.all },
    { key: 'open', label: '待处理', count: counts.open },
    { key: 'handled', label: '已处理', count: counts.handled },
  ];

  return (
    <section className="panel" aria-label="标红复核队列">
      <header className="panel-head">
        <div className="panel-title">
          <span className="dot" style={{ background: '#f79009' }} />
          标红队列
          <span className="panel-meta">{counts.open} 条待处理 / 共 {counts.all} 条</span>
        </div>
      </header>
      <div className="risk-toolbar">
        <div className="seg" role="tablist" aria-label="标红筛选">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={filter === item.key}
              className="seg__btn"
              data-active={String(filter === item.key)}
              data-testid={'filter-' + item.key}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
              <span className="seg__count">{item.count}</span>
            </button>
          ))}
        </div>
        <span className="panel-meta">点击条目试听 · 点「处理」记录结论</span>
      </div>
      <div className="panel-body">
        {visible.length === 0 ? (
          <div className="empty-state" data-testid="risk-empty">
            <strong>没有符合筛选条件的标红</strong>
            {filter === 'open' ? '全部标红都已处理，可以提交下一步。' : '切换上方筛选查看其他标红。'}
          </div>
        ) : (
          <ul className="risk-list" data-testid="risk-list">
            {visible.map((risk, index) => {
              const meta = RISK_META[risk.riskType];
              const from = playbackStartSec(risk.startSec);
              return (
                <li
                  key={risk.id}
                  className={'risk-card' + (risk.id === activeRiskId ? ' is-active' : '')}
                  data-testid={'risk-item-' + risk.id}
                  data-status={risk.status}
                  data-risk-type={risk.riskType}
                  style={{ '--card-accent': meta.accent } as CSSProperties}
                >
                  <button
                    type="button"
                    className="risk-card__hit"
                    data-testid={'risk-play-' + risk.id}
                    aria-label={'试听 ' + risk.id + ' ' + risk.quote}
                    aria-pressed={risk.id === activeRiskId}
                    onClick={() => onActivate(risk)}
                  >
                    <span className="risk-card__top">
                      <span className="risk-card__index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="pill" style={{ background: meta.softBg, color: meta.accent }}>
                        {meta.label}
                      </span>
                      <span className={'pill pill--source-' + risk.source}>{SOURCE_LABEL[risk.source]}</span>
                      <span className="risk-card__time">{formatRange(risk.startSec, risk.endSec)}</span>
                    </span>
                    <span className="risk-card__quote">{risk.quote}</span>
                    <span className="risk-card__hint">
                      <span className="ico" aria-hidden="true">
                        ▶
                      </span>
                      从 {formatClock(from)} 开始试听（start_sec {risk.startSec}s − 3s）
                    </span>
                  </button>
                  <div className="risk-card__foot">
                    <span className={'pill ' + (risk.status === 'open' ? 'pill--open' : 'pill--handled')}>
                      {STATUS_LABEL[risk.status]}
                    </span>
                    <span className="risk-card__decision">
                      {risk.status === 'open' ? (
                        '未处理'
                      ) : (
                        <>
                          <b>{STATUS_LABEL[risk.status]}</b>
                          {risk.decisionNote ? ' · ' + risk.decisionNote : ''}
                        </>
                      )}
                    </span>
                    <Button
                      size="small"
                      variant="outline"
                      theme={risk.status === 'open' ? 'primary' : 'default'}
                      data-testid={'handle-' + risk.id}
                      onClick={() => onHandle(risk)}
                    >
                      {risk.status === 'open' ? '处理' : '调整'}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
