/**
 * My Applications page — timeline view of all applications.
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../../store/AuthContext';
import { applicationsAPI } from '../../api';
import ApplicationTimeline from '../../components/ApplicationTimeline';

export default function MyApplications() {
  const { profile } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (!profile?.id) return;
    applicationsAPI.getByStudent(profile.id)
      .then(r => setApps(r.data.applications || []))
      .finally(() => setLoading(false));
  }, [profile?.id]);

  const filtered = filter ? apps.filter(a => a.status === filter) : apps;

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 20 }}>📋 My Applications</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['', 'applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'].map(s => (
          <button key={s} className={filter === s ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '6px 14px', fontSize: 12 }}
            onClick={() => setFilter(s)}>
            {s ? s.replace('_', ' ') : 'All'} ({s ? apps.filter(a => a.status === s).length : apps.length})
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map(app => (
          <div key={app.id} className="glass-card animate-fade-in" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>{app.job_title}</h3>
                <p style={{ fontSize: 13, color: 'var(--primary-light)' }}>{app.company_name}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className={`badge ${app.status === 'selected' ? 'badge-success' : app.status === 'rejected' ? 'badge-danger' : 'badge-info'}`}>
                  {app.status.replace('_', ' ')}
                </span>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Applied {new Date(app.applied_at).toLocaleDateString('en-IN')}
                </div>
              </div>
            </div>
            <ApplicationTimeline status={app.status} />
            <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 12, color: 'var(--text-secondary)' }}>
              {app.location && <span>📍 {app.location}</span>}
              {app.package_min && <span>💰 {app.package_min}–{app.package_max} LPA</span>}
              {app.interview_date && <span>🗓️ Interview: {new Date(app.interview_date).toLocaleDateString()}</span>}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
            <span style={{ fontSize: 48 }}>📭</span>
            <p style={{ marginTop: 12 }}>No applications found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
