/**
 * MatchScoreBar — visual bar showing job fit percentage.
 */
export default function MatchScoreBar({ score, label = 'Match Score' }) {
  const getColor = (s) => {
    if (s >= 70) return '#10b981';
    if (s >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const color = getColor(score);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{score}%</span>
      </div>
      <div style={{
        height: 6, borderRadius: 3, background: 'rgba(99,102,241,0.1)',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${Math.min(score, 100)}%`,
          background: `linear-gradient(90deg, ${color}aa, ${color})`,
          borderRadius: 3, transition: 'width 1s ease',
        }} />
      </div>
    </div>
  );
}
