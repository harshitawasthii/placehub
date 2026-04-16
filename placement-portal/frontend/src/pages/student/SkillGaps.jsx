/**
 * Skill Gaps page — missing skills with demand bars and resources.
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../../store/AuthContext';
import { studentsAPI } from '../../api';
import SkillTag from '../../components/SkillTag';

export default function SkillGaps() {
  const { profile } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    studentsAPI.getSkillGaps(profile.id).then(r => setData(r.data)).finally(() => setLoading(false));
  }, [profile?.id]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  const maxDemand = data?.gaps?.[0]?.demandCount || 1;

  return (
    <div className="page-container" style={{ maxWidth: 800 }}>
      <h1 className="section-title" style={{ marginBottom: 8 }}>🎯 Skill Gap Analysis</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
        Skills most in demand across {data?.totalEligibleJobs || 0} eligible jobs you haven't applied to yet.
      </p>

      <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Your Current Skills</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(data?.studentSkills || []).map(s => <SkillTag key={s} skill={s} color="rgba(16,185,129,0.12)" />)}
          {(!data?.studentSkills?.length) && <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>No skills listed yet.</span>}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {(data?.gaps || []).map((gap, i) => (
          <div key={gap.skill} className="glass-card animate-fade-in" style={{ padding: 20, animationDelay: `${i * 0.05}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div>
                <span style={{ fontSize: 16, fontWeight: 700 }}>{gap.skill}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 8 }}>
                  Needed in {gap.demandCount} job{gap.demandCount > 1 ? 's' : ''}
                </span>
              </div>
              <a href={gap.resource} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '4px 12px', fontSize: 11, textDecoration: 'none' }}>
                📚 Learn
              </a>
            </div>
            {/* Demand bar */}
            <div style={{ height: 6, borderRadius: 3, background: 'rgba(99,102,241,0.1)', overflow: 'hidden', marginBottom: 8 }}>
              <div style={{
                height: '100%', width: `${(gap.demandCount / maxDemand) * 100}%`,
                background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                borderRadius: 3, transition: 'width 0.8s ease',
              }} />
            </div>
            {gap.sampleJobs?.length > 0 && (
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                e.g., {gap.sampleJobs.join(' • ')}
              </div>
            )}
          </div>
        ))}
        {(!data?.gaps?.length) && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
            <span style={{ fontSize: 48 }}>✅</span>
            <p style={{ marginTop: 12 }}>Great job! No major skill gaps detected.</p>
          </div>
        )}
      </div>
    </div>
  );
}
