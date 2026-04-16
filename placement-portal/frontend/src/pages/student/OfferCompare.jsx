/**
 * Offer Compare page — side-by-side comparison of offers.
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../../store/AuthContext';
import { applicationsAPI, offersAPI } from '../../api';

export default function OfferCompare() {
  const { profile } = useAuth();
  const [offers, setOffers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    applicationsAPI.getByStudent(profile.id).then(r => {
      const selects = (r.data.applications || []).filter(a => ['selected', 'offer_accepted'].includes(a.status));
      setOffers(selects);
    }).finally(() => setLoading(false));
  }, [profile?.id]);

  const toggleSelect = (jobId) => {
    setSelected(prev => prev.includes(jobId) ? prev.filter(id => id !== jobId) : prev.length < 3 ? [...prev, jobId] : prev);
  };

  const handleCompare = async () => {
    if (selected.length < 1) return;
    try {
      const { data } = await offersAPI.compare(selected);
      setComparison(data.comparisons);
    } catch (e) { console.error(e); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 8 }}>⚖️ Offer Comparison</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 20 }}>Select up to 3 offers to compare side by side.</p>

      {offers.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
          <span style={{ fontSize: 48 }}>📭</span>
          <p style={{ color: 'var(--text-secondary)', marginTop: 12 }}>No offers to compare yet. Get placed first!</p>
        </div>
      ) : (
        <>
          <div className="glass-card" style={{ padding: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {offers.map(o => (
                <button key={o.job_id} onClick={() => toggleSelect(o.job_id)}
                  style={{ padding: '8px 16px', borderRadius: 10, border: '1px solid', borderColor: selected.includes(o.job_id) ? 'var(--primary)' : 'var(--border)', background: selected.includes(o.job_id) ? 'rgba(99,102,241,0.15)' : 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontSize: 13 }}>
                  {selected.includes(o.job_id) ? '✓ ' : ''}{o.job_title} @ {o.company_name}
                </button>
              ))}
              <button className="btn-primary" onClick={handleCompare} disabled={selected.length < 1} style={{ marginLeft: 'auto' }}>
                Compare ({selected.length})
              </button>
            </div>
          </div>

          {comparison && (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    {comparison.map(c => (
                      <th key={c.jobId} style={{ minWidth: 180, textTransform: 'none', fontSize: 13 }}>
                        {c.title}<br/><span style={{ color: 'var(--primary-light)', fontWeight: 400 }}>{c.companyName}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Raw Package', key: 'rawPackage', fmt: v => `₹${v} LPA` },
                    { label: 'Location', key: 'location' },
                    { label: 'COL Multiplier', key: 'colMultiplier', fmt: v => `×${v}` },
                    { label: 'Adjusted Salary', key: 'adjustedSalary', fmt: v => `₹${v} LPA`, highlight: true },
                    { label: 'Job Type', key: 'jobTypeLabel' },
                    { label: 'Growth Score', key: 'growthScore', fmt: v => `${v}/10` },
                    { label: 'Work-Life Balance', key: 'wlbScore', fmt: v => `${v}/10` },
                    { label: 'Overall Score', key: 'overallScore', highlight: true },
                  ].map(row => {
                    const values = comparison.map(c => c[row.key]);
                    const best = row.highlight ? Math.max(...values.map(Number)) : null;
                    return (
                      <tr key={row.key}>
                        <td style={{ fontWeight: 600 }}>{row.label}</td>
                        {comparison.map(c => {
                          const val = c[row.key];
                          const isBest = row.highlight && Number(val) === best;
                          return (
                            <td key={c.jobId} style={{ color: isBest ? '#10b981' : 'var(--text-primary)', fontWeight: isBest ? 700 : 400 }}>
                              {isBest ? '⭐ ' : ''}{row.fmt ? row.fmt(val) : val}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
