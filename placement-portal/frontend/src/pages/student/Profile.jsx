/**
 * Student Profile — edit fields, upload resume, manage skill tags.
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../../store/AuthContext';
import { studentsAPI } from '../../api';
import SkillTag from '../../components/SkillTag';
import ReadinessScoreRing from '../../components/ReadinessScoreRing';

export default function Profile() {
  const { profile, setProfile } = useAuth();
  const [form, setForm] = useState({});
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (profile) setForm({ ...profile });
  }, [profile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await studentsAPI.update(profile.id, {
        full_name: form.full_name, branch: form.branch, year: parseInt(form.year),
        cgpa: parseFloat(form.cgpa), backlog_count: parseInt(form.backlog_count) || 0,
        phone: form.phone, linkedin_url: form.linkedin_url, skills: form.skills,
        internship_count: parseInt(form.internship_count) || 0,
        contest_rank: form.contest_rank ? parseInt(form.contest_rank) : null,
        mock_tests_taken: parseInt(form.mock_tests_taken) || 0,
      });
      setProfile(data.student);
      setMessage('Profile updated!');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Error: ' + (e.response?.data?.error || 'Update failed'));
    }
    setSaving(false);
  };

  const handleResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const { data } = await studentsAPI.uploadResume(profile.id, fd);
      setProfile(data.student);
      if (data.extractedSkills?.length) {
        setForm(f => ({ ...f, skills: data.student.skills || f.skills }));
        setMessage(`Resume uploaded! Extracted ${data.extractedSkills.length} skills.`);
      } else {
        setMessage('Resume uploaded!');
      }
      setTimeout(() => setMessage(''), 4000);
    } catch (e) {
      setMessage('Error uploading resume');
    }
    setUploading(false);
  };

  const addSkill = () => {
    if (newSkill.trim() && !form.skills?.includes(newSkill.trim())) {
      setForm(f => ({ ...f, skills: [...(f.skills || []), newSkill.trim()] }));
      setNewSkill('');
    }
  };

  const removeSkill = (skill) => {
    setForm(f => ({ ...f, skills: (f.skills || []).filter(s => s !== skill) }));
  };

  return (
    <div className="page-container" style={{ maxWidth: 800 }}>
      <h1 className="section-title" style={{ marginBottom: 20 }}>👤 My Profile</h1>

      {message && (
        <div className="glass-card" style={{ padding: 12, marginBottom: 16, background: message.startsWith('Error') ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', border: '1px solid', borderColor: message.startsWith('Error') ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)', color: message.startsWith('Error') ? '#f87171' : '#34d399', fontSize: 13 }}>
          {message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: 20 }}>
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ gridColumn: '1 / -1' }}><label className="form-label">Full Name</label><input className="input-field" value={form.full_name || ''} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} /></div>
            <div><label className="form-label">Branch</label><select className="input-field" value={form.branch || ''} onChange={e => setForm(f => ({ ...f, branch: e.target.value }))}>{['CSE','ECE','ME','EE','CE','IT'].map(b => <option key={b}>{b}</option>)}</select></div>
            <div><label className="form-label">Year</label><select className="input-field" value={form.year || ''} onChange={e => setForm(f => ({ ...f, year: e.target.value }))}>{[1,2,3,4].map(y => <option key={y} value={y}>{y}</option>)}</select></div>
            <div><label className="form-label">CGPA</label><input type="number" step="0.01" min="0" max="10" className="input-field" value={form.cgpa || ''} onChange={e => setForm(f => ({ ...f, cgpa: e.target.value }))} /></div>
            <div><label className="form-label">Backlogs</label><input type="number" min="0" className="input-field" value={form.backlog_count || 0} onChange={e => setForm(f => ({ ...f, backlog_count: e.target.value }))} /></div>
            <div><label className="form-label">Phone</label><input className="input-field" value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
            <div><label className="form-label">Internships</label><input type="number" min="0" className="input-field" value={form.internship_count || 0} onChange={e => setForm(f => ({ ...f, internship_count: e.target.value }))} /></div>
            <div><label className="form-label">Contest Rank</label><input type="number" min="0" className="input-field" value={form.contest_rank || ''} onChange={e => setForm(f => ({ ...f, contest_rank: e.target.value }))} /></div>
            <div><label className="form-label">Mock Tests Taken</label><input type="number" min="0" className="input-field" value={form.mock_tests_taken || 0} onChange={e => setForm(f => ({ ...f, mock_tests_taken: e.target.value }))} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label className="form-label">LinkedIn URL</label><input className="input-field" value={form.linkedin_url || ''} onChange={e => setForm(f => ({ ...f, linkedin_url: e.target.value }))} /></div>
          </div>

          {/* Skills */}
          <div style={{ marginTop: 16 }}>
            <label className="form-label">Skills</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              {(form.skills || []).map(s => <SkillTag key={s} skill={s} onRemove={removeSkill} />)}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="input-field" placeholder="Add a skill..." value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
              <button className="btn-secondary" onClick={addSkill}>Add</button>
            </div>
          </div>

          {/* Resume */}
          <div style={{ marginTop: 16 }}>
            <label className="form-label">Resume (PDF)</label>
            <input type="file" accept=".pdf" onChange={handleResume} style={{ fontSize: 13, color: 'var(--text-secondary)' }} />
            {uploading && <span style={{ fontSize: 12, color: 'var(--primary-light)' }}>Uploading...</span>}
            {form.resume_complete && <span className="badge badge-success" style={{ marginLeft: 8 }}>✓ Uploaded</span>}
          </div>

          <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop: 20, width: '100%', justifyContent: 'center' }}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <ReadinessScoreRing score={profile?.readiness_score || 0} size={160} />
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Readiness Score</span>
        </div>
      </div>
    </div>
  );
}
