/**
 * Register page — role-based registration form.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ email: '', password: '', role: 'student', full_name: '', roll_no: '', branch: 'CSE', year: 4, cgpa: '', company_name: '', sector: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await register(form);
      const role = data.user.role;
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'company') navigate('/company/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.details?.map(d => d.message).join(', ') || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'radial-gradient(ellipse at top, rgba(99,102,241,0.1), transparent 60%)' }}>
      <div className="glass-card animate-fade-in" style={{ padding: 40, width: '100%', maxWidth: 500 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span style={{ fontSize: 40 }}>🎓</span>
          <h1 style={{ fontSize: 24, fontWeight: 800 }} className="text-gradient">Create Account</h1>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: 13, marginBottom: 16 }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label className="form-label">I am a</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['student', 'company'].map(role => (
                <button key={role} type="button" onClick={() => setForm(f => ({ ...f, role }))}
                  style={{
                    flex: 1, padding: '10px 16px', borderRadius: 10, border: '1px solid',
                    borderColor: form.role === role ? 'var(--primary)' : 'var(--border)',
                    background: form.role === role ? 'rgba(99,102,241,0.15)' : 'transparent',
                    color: form.role === role ? 'var(--primary-light)' : 'var(--text-secondary)',
                    cursor: 'pointer', fontWeight: 600, fontSize: 13, textTransform: 'capitalize',
                  }}>
                  {role === 'student' ? '🎓 ' : '🏢 '}{role}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Email</label>
              <input name="email" type="email" className="input-field" value={form.email} onChange={handleChange} required />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Password</label>
              <input name="password" type="password" className="input-field" minLength={6} value={form.password} onChange={handleChange} required />
            </div>

            {form.role === 'student' && (
              <>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Full Name</label>
                  <input name="full_name" className="input-field" value={form.full_name} onChange={handleChange} required />
                </div>
                <div>
                  <label className="form-label">Roll No</label>
                  <input name="roll_no" className="input-field" value={form.roll_no} onChange={handleChange} required />
                </div>
                <div>
                  <label className="form-label">Branch</label>
                  <select name="branch" className="input-field" value={form.branch} onChange={handleChange}>
                    {['CSE', 'ECE', 'ME', 'EE', 'CE', 'IT'].map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Year</label>
                  <select name="year" className="input-field" value={form.year} onChange={handleChange}>
                    {[1, 2, 3, 4].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">CGPA</label>
                  <input name="cgpa" type="number" step="0.01" min="0" max="10" className="input-field" value={form.cgpa} onChange={handleChange} />
                </div>
              </>
            )}

            {form.role === 'company' && (
              <>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Company Name</label>
                  <input name="company_name" className="input-field" value={form.company_name} onChange={handleChange} required />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Sector</label>
                  <input name="sector" className="input-field" placeholder="e.g., technology, fintech" value={form.sector} onChange={handleChange} />
                </div>
              </>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '12px 24px', marginTop: 20 }}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-light)', textDecoration: 'none', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
