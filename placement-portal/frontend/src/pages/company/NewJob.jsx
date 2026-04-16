/**
 * New Job posting form for companies.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { jobsAPI } from '../../api';

export default function NewJob() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', location: '', job_type: 'full_time', package_min: '', package_max: '', min_cgpa: 6.0, max_backlogs: 0, deadline: '', status: 'upcoming', required_skills: '', allowed_branches: [], allowed_years: [4] });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const toggleBranch = (b) => setForm(f => ({ ...f, allowed_branches: f.allowed_branches.includes(b) ? f.allowed_branches.filter(x => x !== b) : [...f.allowed_branches, b] }));
  const toggleYear = (y) => setForm(f => ({ ...f, allowed_years: f.allowed_years.includes(y) ? f.allowed_years.filter(x => x !== y) : [...f.allowed_years, y] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await jobsAPI.create({
        ...form,
        company_id: profile.id,
        package_min: parseFloat(form.package_min) || 0,
        package_max: parseFloat(form.package_max) || 0,
        min_cgpa: parseFloat(form.min_cgpa),
        max_backlogs: parseInt(form.max_backlogs),
        required_skills: form.required_skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      navigate('/company/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create job');
    }
    setSaving(false);
  };

  return (
    <div className="page-container" style={{ maxWidth: 700 }}>
      <h1 className="section-title" style={{ marginBottom: 20 }}>➕ Post New Job</h1>

      <form onSubmit={handleSubmit} className="glass-card" style={{ padding: 28 }}>
        {error && <div style={{ padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.1)', color: '#f87171', fontSize: 13, marginBottom: 16 }}>{error}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ gridColumn: '1/-1' }}><label className="form-label">Job Title *</label><input name="title" className="input-field" value={form.title} onChange={handleChange} required /></div>
          <div style={{ gridColumn: '1/-1' }}><label className="form-label">Description</label><textarea name="description" className="input-field" rows={3} value={form.description} onChange={handleChange} /></div>
          <div><label className="form-label">Location</label><input name="location" className="input-field" placeholder="e.g., Bangalore" value={form.location} onChange={handleChange} /></div>
          <div><label className="form-label">Job Type</label><select name="job_type" className="input-field" value={form.job_type} onChange={handleChange}><option value="full_time">Full Time</option><option value="internship">Internship</option><option value="ppo">PPO</option></select></div>
          <div><label className="form-label">Min Package (LPA)</label><input name="package_min" type="number" step="0.1" className="input-field" value={form.package_min} onChange={handleChange} /></div>
          <div><label className="form-label">Max Package (LPA)</label><input name="package_max" type="number" step="0.1" className="input-field" value={form.package_max} onChange={handleChange} /></div>
          <div><label className="form-label">Min CGPA</label><input name="min_cgpa" type="number" step="0.1" min="0" max="10" className="input-field" value={form.min_cgpa} onChange={handleChange} /></div>
          <div><label className="form-label">Max Backlogs</label><input name="max_backlogs" type="number" min="0" className="input-field" value={form.max_backlogs} onChange={handleChange} /></div>
          <div style={{ gridColumn: '1/-1' }}><label className="form-label">Required Skills (comma-separated)</label><input name="required_skills" className="input-field" placeholder="React, Node.js, SQL" value={form.required_skills} onChange={handleChange} /></div>
          <div><label className="form-label">Deadline</label><input name="deadline" type="date" className="input-field" value={form.deadline} onChange={handleChange} /></div>
          <div><label className="form-label">Status</label><select name="status" className="input-field" value={form.status} onChange={handleChange}><option value="upcoming">Upcoming</option><option value="live">Live</option></select></div>
        </div>

        <div style={{ marginTop: 16 }}>
          <label className="form-label">Allowed Branches</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['CSE','ECE','ME','EE','CE','IT'].map(b => (
              <button type="button" key={b} onClick={() => toggleBranch(b)}
                style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid', fontSize: 12, cursor: 'pointer', borderColor: form.allowed_branches.includes(b) ? 'var(--primary)' : 'var(--border)', background: form.allowed_branches.includes(b) ? 'rgba(99,102,241,0.15)' : 'transparent', color: form.allowed_branches.includes(b) ? 'var(--primary-light)' : 'var(--text-secondary)' }}>
                {b}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <label className="form-label">Allowed Years</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {[1,2,3,4].map(y => (
              <button type="button" key={y} onClick={() => toggleYear(y)}
                style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid', fontSize: 12, cursor: 'pointer', borderColor: form.allowed_years.includes(y) ? 'var(--primary)' : 'var(--border)', background: form.allowed_years.includes(y) ? 'rgba(99,102,241,0.15)' : 'transparent', color: form.allowed_years.includes(y) ? 'var(--primary-light)' : 'var(--text-secondary)' }}>
                Year {y}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={saving} style={{ width: '100%', justifyContent: 'center', marginTop: 24, padding: '12px 24px' }}>
          {saving ? 'Creating...' : 'Create Job Posting'}
        </button>
      </form>
    </div>
  );
}
