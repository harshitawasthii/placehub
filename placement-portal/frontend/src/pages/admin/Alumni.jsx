/**
 * Admin Alumni page — alumni table + city heatmap.
 */
import { useState, useEffect } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { alumniAPI } from '../../api';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function AdminAlumni() {
  const [alumni, setAlumni] = useState([]);
  const [heatmap, setHeatmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ branch: '', company: '', city: '' });

  useEffect(() => {
    Promise.all([
      alumniAPI.getAll(filters).then(r => setAlumni(r.data.alumni || [])),
      alumniAPI.heatmap().then(r => setHeatmap(r.data)),
    ]).finally(() => setLoading(false));
  }, [filters]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  const cityData = (heatmap?.byCity || []).map((c, i) => ({ x: i + 1, y: c.count, name: c.city, avgPkg: c.avgPackage, companies: c.companies }));

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 20 }}>👥 Alumni Network</h1>

      {/* City Scatter Plot */}
      {cityData.length > 0 && (
        <div className="glass-card" style={{ padding: 20, marginBottom: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Alumni Distribution by City</h3>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
            {(heatmap?.byCity || []).map((c, i) => (
              <div key={c.city} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, background: 'rgba(99,102,241,0.06)', fontSize: 12 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
                <span style={{ fontWeight: 600 }}>{c.city}</span>
                <span style={{ color: 'var(--text-secondary)' }}>({c.count})</span>
                <span style={{ color: 'var(--primary-light)' }}>₹{c.avgPackage}L avg</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="glass-card" style={{ padding: 12, marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <select className="input-field" style={{ width: 120 }} value={filters.branch} onChange={e => setFilters(f => ({ ...f, branch: e.target.value }))}><option value="">All Branch</option>{['CSE','ECE','ME','EE','CE','IT'].map(b => <option key={b}>{b}</option>)}</select>
        <input className="input-field" style={{ flex: '1 1 150px' }} placeholder="Filter by company..." value={filters.company} onChange={e => setFilters(f => ({ ...f, company: e.target.value }))} />
        <input className="input-field" style={{ flex: '1 1 150px' }} placeholder="Filter by city..." value={filters.city} onChange={e => setFilters(f => ({ ...f, city: e.target.value }))} />
      </div>

      {/* Alumni Table */}
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead><tr><th>Name</th><th>Branch</th><th>Year</th><th>Company</th><th>Role</th><th>City</th><th>Package</th></tr></thead>
          <tbody>
            {alumni.map(a => (
              <tr key={a.id}>
                <td style={{ fontWeight: 600 }}>{a.full_name}</td>
                <td><span className="badge badge-primary">{a.branch}</span></td>
                <td>{a.graduation_year}</td>
                <td>{a.company_name}</td>
                <td>{a.role}</td>
                <td>{a.city}</td>
                <td style={{ fontWeight: 600, color: 'var(--primary-light)' }}>{a.package ? `₹${a.package}L` : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
