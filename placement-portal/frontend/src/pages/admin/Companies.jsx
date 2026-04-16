/**
 * Admin Companies page.
 */
import { useState, useEffect } from 'react';
import { companiesAPI } from '../../api';

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companiesAPI.getAll().then(r => setCompanies(r.data.companies || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 20 }}>🏢 Companies</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {companies.map(c => (
          <div key={c.id} className="glass-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{c.name}</h3>
            <span className="badge badge-primary" style={{ marginBottom: 8, display: 'inline-block' }}>{c.sector || 'General'}</span>
            {c.description && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8, lineHeight: 1.5 }}>{c.description}</p>}
            {c.website && <a href={c.website} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--secondary)' }}>🌐 {c.website}</a>}
          </div>
        ))}
      </div>
    </div>
  );
}
