/**
 * Job Detail page — full info, eligibility check, apply button.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { jobsAPI, applicationsAPI, studentsAPI } from '../../api';
import EligibilityPanel from '../../components/EligibilityPanel';
import SkillTag from '../../components/SkillTag';

export default function JobDetail() {
  const { id } = useParams();
  const { profile, isStudent } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await jobsAPI.getById(id);
        setJob(data.job);
        // Check if student already applied
        if (isStudent && profile?.id) {
          const apps = await applicationsAPI.getByStudent(profile.id);
          setApplied(apps.data.applications?.some(a => a.job_id === id));
        }
      } catch (e) { setError('Job not found'); }
      setLoading(false);
    }
    load();
  }, [id, profile?.id]);

  // Compute eligibility on client side
  useEffect(() => {
    if (job && profile && isStudent) {
      const checks = [
        { label: 'CGPA requirement', required: `Min ${job.min_cgpa}`, actual: parseFloat(profile.cgpa), pass: parseFloat(profile.cgpa) >= parseFloat(job.min_cgpa) },
        { label: 'Backlog policy', required: `Max ${job.max_backlogs}`, actual: profile.backlog_count || 0, pass: (profile.backlog_count || 0) <= job.max_backlogs },
        { label: 'Branch eligible', required: (job.allowed_branches || []).join(', ') || 'All', actual: profile.branch, pass: !job.allowed_branches?.length || job.allowed_branches.includes(profile.branch) },
        { label: 'Year of study', required: (job.allowed_years || []).join(', ') || 'All', actual: profile.year, pass: !job.allowed_years?.length || job.allowed_years.includes(profile.year) },
        { label: 'Placement status', required: 'Not placed', actual: profile.placement_status, pass: profile.placement_status !== 'placed' },
      ];
      setEligibility({ eligible: checks.every(c => c.pass), checks });
    }
  }, [job, profile]);

  async function handleApply() {
    setApplying(true);
    try {
      await applicationsAPI.apply({ student_id: profile.id, job_id: id });
      setApplied(true);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to apply');
    }
    setApplying(false);
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;
  if (!job) return <div className="page-container"><p>Job not found.</p></div>;

  return (
    <div className="page-container" style={{ maxWidth: 900 }}>
      <button onClick={() => navigate(-1)} className="btn-secondary" style={{ marginBottom: 16, padding: '6px 16px', fontSize: 12 }}>← Back</button>

      <div className="glass-card animate-fade-in" style={{ padding: 32, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800 }}>{job.title}</h1>
            <p style={{ fontSize: 16, color: 'var(--primary-light)', fontWeight: 600, marginTop: 4 }}>{job.company_name}</p>
          </div>
          <span className={`badge ${job.status === 'live' ? 'badge-success' : 'badge-info'}`}>{job.status}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 20 }}>
          {[
            { icon: '📍', label: 'Location', value: job.location || 'Remote' },
            { icon: '💼', label: 'Type', value: (job.job_type || 'full_time').replace('_', ' ') },
            { icon: '💰', label: 'Package', value: `${job.package_min || 0} - ${job.package_max || 0} LPA` },
            { icon: '📊', label: 'Min CGPA', value: job.min_cgpa },
            { icon: '📅', label: 'Deadline', value: job.deadline ? new Date(job.deadline).toLocaleDateString('en-IN') : 'N/A' },
            { icon: '👥', label: 'Applicants', value: job.applicant_count || 0 },
          ].map(item => (
            <div key={item.label} style={{ padding: 12, borderRadius: 12, background: 'rgba(99,102,241,0.06)' }}>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.icon} {item.label}</div>
              <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{item.value}</div>
            </div>
          ))}
        </div>

        {job.description && (
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Description</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{job.description}</p>
          </div>
        )}

        {job.required_skills?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Required Skills</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {job.required_skills.map(s => <SkillTag key={s} skill={s} />)}
            </div>
          </div>
        )}

        {error && <div style={{ padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.1)', color: '#f87171', fontSize: 13, marginBottom: 16 }}>{error}</div>}

        {isStudent && (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            {applied ? (
              <span className="badge badge-success" style={{ padding: '10px 20px', fontSize: 14 }}>✓ Already Applied</span>
            ) : (
              <button className="btn-primary" onClick={handleApply} disabled={applying || !eligibility?.eligible || !['live', 'upcoming'].includes(job.status)} style={{ padding: '12px 32px' }}>
                {applying ? 'Applying...' : eligibility?.eligible ? 'Apply Now' : 'Not Eligible'}
              </button>
            )}
          </div>
        )}
      </div>

      {isStudent && eligibility && <EligibilityPanel checks={eligibility.checks} eligible={eligibility.eligible} />}
    </div>
  );
}
