/**
 * Student Dashboard — readiness score ring, top job matches, recent notifications, application status.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { studentsAPI, applicationsAPI } from '../../api';
import ReadinessScoreRing from '../../components/ReadinessScoreRing';
import JobCard from '../../components/JobCard';
import ApplicationTimeline from '../../components/ApplicationTimeline';

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [readiness, setReadiness] = useState(null);
  const [matches, setMatches] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    Promise.all([
      studentsAPI.getReadiness(profile.id).then(r => setReadiness(r.data)),
      studentsAPI.getMatches(profile.id).then(r => setMatches(r.data.matches || [])),
      applicationsAPI.getByStudent(profile.id).then(r => setApplications(r.data.applications || [])),
    ]).finally(() => setLoading(false));
  }, [profile?.id]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <div style={{ marginBottom: 24 }}>
        <h1 className="section-title">Welcome, {profile?.full_name || 'Student'} 👋</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{profile?.branch} • Year {profile?.year} • CGPA: {profile?.cgpa}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginBottom: 24 }}>
        {/* Readiness Score */}
        <div className="glass-card" style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 24 }}>
          <ReadinessScoreRing score={readiness?.total || profile?.readiness_score || 0} />
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Readiness Score</h3>
            {readiness?.breakdown && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {Object.entries(readiness.breakdown).filter(([k]) => k !== 'backlogs').map(([key, val]) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{key}</span>
                    <span style={{ fontWeight: 600, color: 'var(--primary-light)' }}>{val.score}/{val.max}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Stats</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: 'Applications', value: applications.length, icon: '📋' },
              { label: 'Shortlisted', value: applications.filter(a => a.status === 'shortlisted').length, icon: '⭐' },
              { label: 'Interviews', value: applications.filter(a => a.status === 'interview_scheduled').length, icon: '🎤' },
              { label: 'Offers', value: applications.filter(a => ['selected', 'offer_accepted'].includes(a.status)).length, icon: '🎉' },
            ].map(stat => (
              <div key={stat.label} style={{ padding: 12, borderRadius: 12, background: 'rgba(99,102,241,0.06)', textAlign: 'center' }}>
                <div style={{ fontSize: 20 }}>{stat.icon}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary-light)' }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Job Matches */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>🎯 Top Job Matches</h2>
          <Link to="/jobs" style={{ color: 'var(--primary-light)', fontSize: 13, textDecoration: 'none' }}>View All →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {matches.slice(0, 3).map(job => <JobCard key={job.id} job={job} showScore />)}
          {matches.length === 0 && <p style={{ color: 'var(--text-secondary)', fontSize: 14, padding: 20 }}>No matching jobs found yet.</p>}
        </div>
      </div>

      {/* Recent Applications */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>📋 Recent Applications</h2>
          <Link to="/my-applications" style={{ color: 'var(--primary-light)', fontSize: 13, textDecoration: 'none' }}>View All →</Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {applications.slice(0, 4).map(app => (
            <div key={app.id} className="glass-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{app.job_title}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 13, marginLeft: 8 }}>at {app.company_name}</span>
                </div>
                <span className={`badge ${app.status === 'selected' ? 'badge-success' : app.status === 'rejected' ? 'badge-danger' : 'badge-info'}`}>
                  {app.status.replace('_', ' ')}
                </span>
              </div>
              <ApplicationTimeline status={app.status} />
            </div>
          ))}
          {applications.length === 0 && <p style={{ color: 'var(--text-secondary)', fontSize: 14, padding: 20 }}>No applications yet. Start applying!</p>}
        </div>
      </div>
    </div>
  );
}
