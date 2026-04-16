/**
 * EligibilityPanel — per-criteria checklist (pass/fail rows).
 */
export default function EligibilityPanel({ checks = [], eligible }) {
  return (
    <div className="glass-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <span style={{ fontSize: 20 }}>{eligible ? '✅' : '❌'}</span>
        <h4 style={{ fontSize: 16, fontWeight: 700, color: eligible ? '#10b981' : '#ef4444' }}>
          {eligible ? 'You are eligible!' : 'Not eligible'}
        </h4>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {checks.map((check, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '8px 12px', borderRadius: 10,
            background: check.pass ? 'rgba(16,185,129,0.06)' : 'rgba(239,68,68,0.06)',
            border: `1px solid ${check.pass ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14 }}>{check.pass ? '✓' : '✗'}</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{check.label}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Req: {check.required} | Yours: {String(check.actual)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
