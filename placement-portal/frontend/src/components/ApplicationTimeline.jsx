/**
 * ApplicationTimeline — horizontal stepper showing application stages.
 */
const STAGES = ['applied', 'shortlisted', 'interview_scheduled', 'selected', 'offer_accepted'];
const STAGE_LABELS = {
  applied: 'Applied', shortlisted: 'Shortlisted',
  interview_scheduled: 'Interview', selected: 'Selected',
  offer_accepted: 'Accepted', rejected: 'Rejected', offer_declined: 'Declined',
};

export default function ApplicationTimeline({ status }) {
  const isRejected = status === 'rejected' || status === 'offer_declined';
  const currentIndex = STAGES.indexOf(status);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, width: '100%' }}>
      {STAGES.map((stage, i) => {
        const isCompleted = currentIndex >= i;
        const isCurrent = status === stage;

        return (
          <div key={stage} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, flexShrink: 0,
              background: isRejected && isCurrent ? '#ef4444'
                : isCompleted ? 'var(--primary)' : 'rgba(99,102,241,0.15)',
              color: isCompleted || (isRejected && isCurrent) ? '#fff' : 'var(--text-secondary)',
              boxShadow: isCurrent ? '0 0 12px var(--glow)' : 'none',
              transition: 'all 0.3s ease',
            }}>
              {isCompleted && !isCurrent ? '✓' : i + 1}
            </div>
            {i < STAGES.length - 1 && (
              <div style={{
                flex: 1, height: 2, marginLeft: 4, marginRight: 4,
                background: isCompleted && currentIndex > i
                  ? 'var(--primary)' : 'rgba(99,102,241,0.15)',
                transition: 'background 0.3s ease',
              }} />
            )}
          </div>
        );
      })}
      {isRejected && (
        <div style={{
          marginLeft: 8, padding: '4px 10px', borderRadius: 8,
          background: 'rgba(239,68,68,0.15)', color: '#f87171',
          fontSize: 11, fontWeight: 600,
        }}>
          {STAGE_LABELS[status]}
        </div>
      )}
    </div>
  );
}
