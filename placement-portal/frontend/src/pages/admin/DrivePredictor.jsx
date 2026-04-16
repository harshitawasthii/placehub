/**
 * Drive Predictor page — shows predicted company arrival months.
 */
import { useState, useEffect } from 'react';
import { jobsAPI } from '../../api';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function DrivePredictor() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobsAPI.getPredictions().then(r => setPredictions(r.data.predictions || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  const confidenceColors = { high: '#10b981', medium: '#f59e0b', low: '#94a3b8' };

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 8 }}>🔮 Drive Timeline Predictor</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Based on historical data analysis of past placement drives.</p>

      {/* Calendar Heatmap */}
      <div className="glass-card" style={{ padding: 20, marginBottom: 24, overflowX: 'auto' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Expected Arrival Calendar</h3>
        <div style={{ display: 'grid', gridTemplateColumns: `120px repeat(12, 1fr)`, gap: 4, fontSize: 11 }}>
          <div />
          {MONTHS.map(m => <div key={m} style={{ textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 600, padding: 4 }}>{m}</div>)}

          {predictions.map(p => (
            <>
              <div key={p.company} style={{ fontWeight: 600, padding: '4px 0', display: 'flex', alignItems: 'center', fontSize: 12, color: 'var(--text-primary)' }}>{p.company}</div>
              {MONTHS.map((_, i) => {
                const isMonth = p.predictedMonth === i + 1;
                return (
                  <div key={i} style={{
                    height: 32, borderRadius: 6,
                    background: isMonth ? confidenceColors[p.confidence] : 'rgba(99,102,241,0.04)',
                    border: isMonth ? 'none' : '1px solid rgba(99,102,241,0.06)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontWeight: isMonth ? 700 : 400,
                    color: isMonth ? '#fff' : 'transparent',
                    transition: 'all 0.3s ease',
                    cursor: isMonth ? 'pointer' : 'default',
                  }} title={isMonth ? `${p.company}: ₹${p.avgPackage}L avg | ${p.typicalRoles.join(', ')}` : ''}>
                    {isMonth ? '●' : ''}
                  </div>
                );
              })}
            </>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 11 }}>
          {Object.entries(confidenceColors).map(([level, color]) => (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: color }} />
              <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{level} confidence</span>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {predictions.map(p => (
          <div key={p.company} className="glass-card animate-fade-in" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>{p.company}</h3>
              <span className="badge" style={{ background: `${confidenceColors[p.confidence]}20`, color: confidenceColors[p.confidence] }}>{p.confidence}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
              <div><span style={{ color: 'var(--text-secondary)' }}>Expected:</span> <strong>{p.predictedMonthName}</strong></div>
              <div><span style={{ color: 'var(--text-secondary)' }}>Avg Package:</span> <strong>₹{p.avgPackage}L</strong></div>
              <div><span style={{ color: 'var(--text-secondary)' }}>Avg Selected:</span> <strong>{p.avgStudentsSelected || 'N/A'}</strong></div>
              <div><span style={{ color: 'var(--text-secondary)' }}>Data Points:</span> <strong>{p.dataPoints}</strong></div>
            </div>
            {p.typicalRoles?.length > 0 && (
              <div style={{ marginTop: 8, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {p.typicalRoles.map(r => <span key={r} style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, background: 'rgba(99,102,241,0.1)', color: 'var(--primary-light)' }}>{r}</span>)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
