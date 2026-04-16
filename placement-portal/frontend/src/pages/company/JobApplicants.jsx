/**
 * Company Job Applicants page — view and manage applicants per job.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationsAPI, jobsAPI } from '../../api';

export default function JobApplicants() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    Promise.all([
      jobsAPI.getById(id).then(r => setJob(r.data.job)),
      applicationsAPI.getByJob(id).then(r => setApplicants(r.data.applications || [])),
    ]).finally(() => setLoading(false));
  }, [id]);

  async function updateStatus(appId, status) {
    try {
      await applicationsAPI.updateStatus(appId, { status });
      setApplicants(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
    } catch (e) { console.error(e); }
  }

  const filtered = filter ? applicants.filter(a => a.status === filter) : applicants;

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <button onClick={() => navigate(-1)} className="btn-secondary" style={{ marginBottom: 16, padding: '6px 16px', fontSize: 12 }}>← Back</button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 className="section-title">{job?.title || 'Job'} — Applicants</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{applicants.length} total applicants</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['', 'applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'].map(s => (
          <button key={s} className={filter === s ? 'btn-primary' : 'btn-secondary'} style={{ padding: '6px 14px', fontSize: 12 }} onClick={() => setFilter(s)}>
            {s ? s.replace('_', ' ') : 'All'}
          </button>
        ))}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr><th>Name</th><th>Roll No</th><th>Branch</th><th>CGPA</th><th>Score</th><th>Skills</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map(app => (
              <tr key={app.id}>
                <td style={{ fontWeight: 600 }}>{app.full_name}</td>
                <td>{app.roll_no}</td>
                <td><span className="badge badge-primary">{app.branch}</span></td>
                <td>{app.cgpa}</td>
                <td><span style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{app.readiness_score}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 200 }}>
                    {(app.skills || []).slice(0, 3).map(s => <span key={s} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: 'rgba(99,102,241,0.1)', color: 'var(--primary-light)' }}>{s}</span>)}
                  </div>
                </td>
                <td><span className={`badge ${app.status === 'selected' ? 'badge-success' : app.status === 'rejected' ? 'badge-danger' : 'badge-info'}`}>{app.status.replace('_', ' ')}</span></td>
                <td>
                  <select className="input-field" style={{ padding: '4px 8px', fontSize: 11, width: 140 }} value={app.status} onChange={e => updateStatus(app.id, e.target.value)}>
                    {['applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>No applicants found.</p>}
      </div>
    </div>
  );
}
