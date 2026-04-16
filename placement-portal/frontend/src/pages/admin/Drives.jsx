/**
 * Admin Drives page — manage all drives, broadcast notifications.
 */
import { useState, useEffect } from 'react';
import { jobsAPI, notificationsAPI } from '../../api';

export default function AdminDrives() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [broadcasting, setBroadcasting] = useState(false);
  const [broadcast, setBroadcast] = useState({ title: '', message: '', target_role: 'student', target_branch: '', target_year: '' });
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    jobsAPI.getAll({ limit: 50 }).then(r => setJobs(r.data.jobs || [])).finally(() => setLoading(false));
  }, []);

  async function handleBroadcast(e) {
    e.preventDefault();
    setBroadcasting(true);
    try {
      const params = { ...broadcast };
      if (!params.target_branch) delete params.target_branch;
      if (!params.target_year) delete params.target_year;
      const { data } = await notificationsAPI.broadcast(params);
      setMsg(`✅ Sent to ${data.count} users`);
      setShowBroadcast(false);
      setBroadcast({ title: '', message: '', target_role: 'student', target_branch: '', target_year: '' });
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('Failed to send'); }
    setBroadcasting(false);
  }

  async function updateJobStatus(id, status) {
    await jobsAPI.update(id, { status });
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status } : j));
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 className="section-title">📅 Drive Management</h1>
        <button className="btn-primary" onClick={() => setShowBroadcast(!showBroadcast)}>📢 Broadcast</button>
      </div>

      {msg && <div className="glass-card" style={{ padding: 12, marginBottom: 16, background: 'rgba(16,185,129,0.1)', color: '#34d399', fontSize: 13 }}>{msg}</div>}

      {showBroadcast && (
        <form onSubmit={handleBroadcast} className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>📢 Broadcast Notification</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1/-1' }}><label className="form-label">Title</label><input className="input-field" value={broadcast.title} onChange={e => setBroadcast(b => ({ ...b, title: e.target.value }))} required /></div>
            <div style={{ gridColumn: '1/-1' }}><label className="form-label">Message</label><textarea className="input-field" rows={2} value={broadcast.message} onChange={e => setBroadcast(b => ({ ...b, message: e.target.value }))} required /></div>
            <div><label className="form-label">Target</label><select className="input-field" value={broadcast.target_role} onChange={e => setBroadcast(b => ({ ...b, target_role: e.target.value }))}><option value="student">Students</option><option value="company">Companies</option><option value="all">All</option></select></div>
            <div><label className="form-label">Branch Filter</label><select className="input-field" value={broadcast.target_branch} onChange={e => setBroadcast(b => ({ ...b, target_branch: e.target.value }))}><option value="">All</option>{['CSE','ECE','ME','EE','CE','IT'].map(b => <option key={b}>{b}</option>)}</select></div>
          </div>
          <button type="submit" className="btn-primary" disabled={broadcasting} style={{ marginTop: 12 }}>{broadcasting ? 'Sending...' : 'Send Notification'}</button>
        </form>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead><tr><th>Title</th><th>Company</th><th>Location</th><th>Package</th><th>Applicants</th><th>Deadline</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {jobs.map(j => (
              <tr key={j.id}>
                <td style={{ fontWeight: 600 }}>{j.title}</td>
                <td>{j.company_name}</td>
                <td>{j.location}</td>
                <td>{j.package_min}–{j.package_max}L</td>
                <td style={{ fontWeight: 600, color: 'var(--primary-light)' }}>{j.applicant_count}</td>
                <td style={{ fontSize: 12 }}>{j.deadline ? new Date(j.deadline).toLocaleDateString('en-IN') : '-'}</td>
                <td><span className={`badge ${j.status === 'live' ? 'badge-success' : j.status === 'upcoming' ? 'badge-info' : 'badge-warning'}`}>{j.status}</span></td>
                <td><select className="input-field" style={{ padding: '3px 6px', fontSize: 11, width: 110 }} value={j.status} onChange={e => updateJobStatus(j.id, e.target.value)}><option value="upcoming">Upcoming</option><option value="live">Live</option><option value="closed">Closed</option><option value="completed">Completed</option></select></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
