export default function NoticeBanner() {
  return (
    <div className="ai-notice" role="note" data-testid="ai-notice">
      <span className="ai-notice__badge">复核提示</span>
      <div>
        <div className="ai-notice__title">AI 标红仅供参考，需员工复核</div>
        <div className="ai-notice__text">
          AI 标红只是复核队列中的待办，不直接对外发送，也不会自动修改节目；AI 不计算金额，本页不展示任何由 AI
          推算的费用。
        </div>
      </div>
    </div>
  );
}
