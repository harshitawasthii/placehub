/**
 * Company Dashboard — active postings, applicant counts, funnel stats.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { companiesAPI } from '../../api';

export default function CompanyDashboard() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    companiesAPI.getJobs(profile.id).then(r => setJobs(r.data.jobs || [])).finally(() => setLoading(false));
  }, [profile?.id]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  const liveJobs = jobs.filter(j => j.status === 'live');
  const totalApplicants = jobs.reduce((sum, j) => sum + parseInt(j.applicant_count || 0), 0);

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 className="section-title">Company Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{profile?.name}</p>
        </div>
        <Link to="/company/jobs/new" className="btn-primary" style={{ textDecoration: 'none' }}>➕ Post New Job</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Postings', value: jobs.length, icon: '📋' },
          { label: 'Live Jobs', value: liveJobs.length, icon: '🟢' },
          { label: 'Total Applicants', value: totalApplicants, icon: '👥' },
          { label: 'Avg Applicants/Job', value: jobs.length ? Math.round(totalApplicants / jobs.length) : 0, icon: '📊' },
        ].map(s => (
          <div key={s.label} className="glass-card" style={{ padding: 20, textAlign: 'center' }}>
            <div style={{ fontSize: 28 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--primary-light)', marginTop: 4 }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Your Postings</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {jobs.map(job => (
          <Link key={job.id} to={`/company/jobs/${job.id}`} style={{ textDecoration: 'none' }}>
            <div className="glass-card" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{job.title}</h3>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{job.location} • {(job.job_type || '').replace('_', ' ')} • {job.package_min}–{job.package_max} LPA</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary-light)' }}>{job.applicant_count} applicants</span>
                <span className={`badge ${job.status === 'live' ? 'badge-success' : job.status === 'upcoming' ? 'badge-info' : 'badge-warning'}`}>{job.status}</span>
              </div>
            </div>
          </Link>
        ))}
        {jobs.length === 0 && <p style={{ color: 'var(--text-secondary)', padding: 20 }}>No job postings yet. Create your first one!</p>}
      </div>
    </div>
  );
}
