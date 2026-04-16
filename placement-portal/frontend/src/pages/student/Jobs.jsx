/**
 * Jobs listing page — browse, filter, and view all open jobs.
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../../store/AuthContext';
import { jobsAPI } from '../../api';
import JobCard from '../../components/JobCard';

export default function Jobs() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', branch: '', keyword: '', cgpa: '' });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });

  useEffect(() => {
    fetchJobs();
  }, [filters, pagination.page]);

  async function fetchJobs() {
    setLoading(true);
    try {
      const params = { ...filters, page: pagination.page, limit: 12 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await jobsAPI.getAll(params);
      setJobs(data.jobs || []);
      setPagination(p => ({ ...p, totalPages: data.pagination?.totalPages || 1 }));
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 20 }}>💼 Job Openings</h1>

      {/* Filters */}
      <div className="glass-card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <input className="input-field" style={{ flex: '1 1 200px' }} placeholder="🔍 Search jobs..." value={filters.keyword} onChange={e => setFilters(f => ({ ...f, keyword: e.target.value }))} />
        <select className="input-field" style={{ width: 130 }} value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">All Status</option>
          <option value="live">Live</option>
          <option value="upcoming">Upcoming</option>
          <option value="closed">Closed</option>
        </select>
        <select className="input-field" style={{ width: 120 }} value={filters.branch} onChange={e => setFilters(f => ({ ...f, branch: e.target.value }))}>
          <option value="">All Branch</option>
          {['CSE', 'ECE', 'ME', 'EE', 'CE', 'IT'].map(b => <option key={b} value={b}>{b}</option>)}
        </select>
        {profile?.cgpa && (
          <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: 12 }} onClick={() => setFilters(f => ({ ...f, cgpa: f.cgpa ? '' : profile.cgpa }))}>
            {filters.cgpa ? '✓ My CGPA filter' : 'Filter by my CGPA'}
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
            {jobs.map(job => <JobCard key={job.id} job={job} />)}
          </div>
          {jobs.length === 0 && (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
              <span style={{ fontSize: 48 }}>📭</span>
              <p style={{ marginTop: 12 }}>No jobs found matching your filters.</p>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
              {Array.from({ length: pagination.totalPages }, (_, i) => (
                <button key={i} className={pagination.page === i + 1 ? 'btn-primary' : 'btn-secondary'}
                  style={{ padding: '6px 14px', fontSize: 13 }}
                  onClick={() => setPagination(p => ({ ...p, page: i + 1 }))}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
