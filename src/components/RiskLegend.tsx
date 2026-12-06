import { RISK_META, RISK_TYPE_ORDER } from '../lib/riskMeta';

export default function RiskLegend() {
  return (
    <div className="legend" aria-label="risk_type 底色图例" data-testid="risk-legend">
      {RISK_TYPE_ORDER.map((type) => (
        <span className="legend__item" key={type} data-testid={'legend-' + type}>
          <span
            className="legend__swatch"
            data-color={RISK_META[type].bg}
            style={{ background: RISK_META[type].bg, borderColor: RISK_META[type].accent }}
          />
          {RISK_META[type].label}
        </span>
      ))}
    </div>
  );
}
