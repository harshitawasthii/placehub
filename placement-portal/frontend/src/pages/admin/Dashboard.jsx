/**
 * Admin Dashboard — full analytics overview with charts.
 */
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyticsAPI } from '../../api';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [branchData, setBranchData] = useState([]);
  const [companyData, setCompanyData] = useState([]);
  const [packageData, setPackageData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsAPI.overview().then(r => setOverview(r.data)),
      analyticsAPI.byBranch().then(r => setBranchData(r.data.branchStats || [])),
      analyticsAPI.byCompany().then(r => setCompanyData(r.data.topRecruiters || [])),
      analyticsAPI.packages().then(r => setPackageData(r.data.distribution || [])),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  const metrics = overview ? [
    { label: 'Total Students', value: overview.totalStudents, icon: '🎓' },
    { label: 'Placed', value: overview.placedStudents, icon: '✅' },
    { label: 'Placement %', value: `${overview.placementPercentage}%`, icon: '📊' },
    { label: 'Companies', value: overview.totalCompanies, icon: '🏢' },
    { label: 'Active Jobs', value: overview.activeJobs, icon: '💼' },
    { label: 'Applications', value: overview.totalApplications, icon: '📋' },
    { label: 'Avg Package', value: `₹${overview.avgPackage}L`, icon: '💰' },
    { label: 'Highest Package', value: `₹${overview.highestPackage}L`, icon: '🏆' },
  ] : [];

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 20 }}>📊 Admin Dashboard</h1>

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        {metrics.map(m => (
          <div key={m.label} className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 24 }}>{m.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary-light)', marginTop: 4 }}>{m.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{m.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20 }}>
        {/* Branch Placement Chart */}
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Placements by Branch</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={branchData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="branch" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, color: '#f1f5f9' }} />
              <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} name="Total" />
              <Bar dataKey="placed" fill="#10b981" radius={[4, 4, 0, 0]} name="Placed" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Package Distribution */}
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Package Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={packageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="bucket" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, color: '#f1f5f9' }} />
              <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Students" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Recruiters */}
        <div className="glass-card" style={{ padding: 20, gridColumn: '1 / -1' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Top Recruiters</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Company</th><th>Sector</th><th>Offers</th><th>Avg Package</th><th>Max Package</th><th>Jobs Posted</th></tr></thead>
              <tbody>
                {companyData.map(c => (
                  <tr key={c.company}>
                    <td style={{ fontWeight: 600 }}>{c.company}</td>
                    <td><span className="badge badge-primary">{c.sector}</span></td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{c.offersMade}</td>
                    <td>₹{c.avgPackage}L</td>
                    <td>₹{c.maxPackage}L</td>
                    <td>{c.totalJobsPosted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
