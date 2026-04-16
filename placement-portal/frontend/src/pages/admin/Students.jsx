/**
 * Admin Students — full student table with search/filter, update status.
 */
import { useState, useEffect } from 'react';
import { studentsAPI } from '../../api';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', branch: '', status: '' });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  useEffect(() => { fetchStudents(); }, [filters, pagination.page]);

  async function fetchStudents() {
    setLoading(true);
    try {
      const params = { ...filters, page: pagination.page, limit: 20 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await studentsAPI.getAll(params);
      setStudents(data.students || []);
      setPagination(p => ({ ...p, totalPages: data.pagination?.totalPages || 1, total: data.pagination?.total || 0 }));
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  async function updateStatus(id, status) {
    try {
      await studentsAPI.update(id, { placement_status: status });
      setStudents(prev => prev.map(s => s.id === id ? { ...s, placement_status: status } : s));
    } catch (e) { console.error(e); }
  }

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 4 }}>🎓 Students</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>{pagination.total} total students</p>

      <div className="glass-card" style={{ padding: 12, marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <input className="input-field" style={{ flex: '1 1 200px' }} placeholder="🔍 Search by name or roll no..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} />
        <select className="input-field" style={{ width: 120 }} value={filters.branch} onChange={e => setFilters(f => ({ ...f, branch: e.target.value }))}><option value="">All Branch</option>{['CSE','ECE','ME','EE','CE','IT'].map(b => <option key={b}>{b}</option>)}</select>
        <select className="input-field" style={{ width: 130 }} value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}><option value="">All Status</option><option value="eligible">Eligible</option><option value="placed">Placed</option><option value="not_eligible">Not Eligible</option><option value="opted_out">Opted Out</option></select>
      </div>

      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div> : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead><tr><th>Name</th><th>Roll No</th><th>Branch</th><th>Year</th><th>CGPA</th><th>Backlogs</th><th>Skills</th><th>Score</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.full_name}</td>
                  <td style={{ fontSize: 12 }}>{s.roll_no}</td>
                  <td><span className="badge badge-primary">{s.branch}</span></td>
                  <td>{s.year}</td>
                  <td style={{ fontWeight: 600 }}>{s.cgpa}</td>
                  <td>{s.backlog_count > 0 ? <span style={{ color: '#f87171' }}>{s.backlog_count}</span> : '0'}</td>
                  <td><div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', maxWidth: 160 }}>{(s.skills || []).slice(0, 3).map(sk => <span key={sk} style={{ fontSize: 10, padding: '1px 5px', borderRadius: 4, background: 'rgba(99,102,241,0.1)', color: 'var(--primary-light)' }}>{sk}</span>)}{(s.skills || []).length > 3 && <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>+{s.skills.length - 3}</span>}</div></td>
                  <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{s.readiness_score}</td>
                  <td><span className={`badge ${s.placement_status === 'placed' ? 'badge-success' : s.placement_status === 'eligible' ? 'badge-info' : 'badge-warning'}`}>{s.placement_status}</span></td>
                  <td><select className="input-field" style={{ padding: '3px 6px', fontSize: 11, width: 110 }} value={s.placement_status} onChange={e => updateStatus(s.id, e.target.value)}><option value="eligible">Eligible</option><option value="placed">Placed</option><option value="not_eligible">Not Eligible</option><option value="opted_out">Opted Out</option></select></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          {Array.from({ length: pagination.totalPages }, (_, i) => (
            <button key={i} className={pagination.page === i + 1 ? 'btn-primary' : 'btn-secondary'} style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setPagination(p => ({ ...p, page: i + 1 }))}>{i + 1}</button>
          ))}
        </div>
      )}
    </div>
  );
}
