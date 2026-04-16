/**
 * JobCard — compact job listing card with eligibility badge.
 */
import { Link } from 'react-router-dom';
import MatchScoreBar from './MatchScoreBar';

export default function JobCard({ job, showScore = false }) {
  const statusColors = {
    live: 'badge-success', upcoming: 'badge-info',
    closed: 'badge-danger', completed: 'badge-warning',
  };

  return (
    <div className="glass-card animate-fade-in" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <Link to={`/jobs/${job.id}`} style={{ textDecoration: 'none' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
              {job.title}
            </h3>
          </Link>
          <p style={{ fontSize: 14, color: 'var(--primary-light)', fontWeight: 500 }}>
            {job.company_name}
          </p>
        </div>
        <span className={`badge ${statusColors[job.status] || 'badge-info'}`}>
          {job.status}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
        {job.location && <span>📍 {job.location}</span>}
        {job.job_type && <span>💼 {job.job_type.replace('_', ' ')}</span>}
        {(job.package_min || job.package_max) && (
          <span>💰 {job.package_min}–{job.package_max} LPA</span>
        )}
        {job.applicant_count !== undefined && <span>👥 {job.applicant_count} applicants</span>}
      </div>

      {job.required_skills?.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {job.required_skills.slice(0, 5).map(skill => (
            <span key={skill} style={{
              padding: '3px 10px', borderRadius: 8, fontSize: 11, fontWeight: 500,
              background: 'rgba(99,102,241,0.1)', color: 'var(--primary-light)',
              border: '1px solid rgba(99,102,241,0.15)',
            }}>
              {skill}
            </span>
          ))}
          {job.required_skills.length > 5 && (
            <span style={{ fontSize: 11, color: 'var(--text-secondary)', padding: '3px 0' }}>
              +{job.required_skills.length - 5} more
            </span>
          )}
        </div>
      )}

      {showScore && job.score > 0 && (
        <MatchScoreBar score={job.score} />
      )}

      {job.deadline && (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>
          ⏰ Deadline: {new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      )}
    </div>
  );
}
