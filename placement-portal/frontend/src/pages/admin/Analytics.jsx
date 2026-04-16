/**
 * Admin Analytics — deep analytics with all charts.
 */
import { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { analyticsAPI } from '../../api';

export default function AdminAnalytics() {
  const [overview, setOverview] = useState(null);
  const [branch, setBranch] = useState([]);
  const [packages, setPackages] = useState([]);
  const [trends, setTrends] = useState([]);
  const [company, setCompany] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsAPI.overview().then(r => setOverview(r.data)),
      analyticsAPI.byBranch().then(r => setBranch(r.data.branchStats || [])),
      analyticsAPI.packages().then(r => setPackages(r.data.distribution || [])),
      analyticsAPI.trends().then(r => setTrends(r.data.trends || [])),
      analyticsAPI.byCompany().then(r => setCompany(r.data.topRecruiters || [])),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;

  const tooltipStyle = { background: '#1e1b4b', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, color: '#f1f5f9' };

  return (
    <div className="page-container">
      <h1 className="section-title" style={{ marginBottom: 24 }}>📈 Deep Analytics</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: 20 }}>
        {/* Branch Placement Rate */}
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Placement Rate by Branch</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={branch}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="branch" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Bar dataKey="total" fill="#6366f1" name="Total" radius={[4,4,0,0]} />
              <Bar dataKey="placed" fill="#10b981" name="Placed" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Avg Package by Branch */}
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Average Package by Branch (LPA)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={branch}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="branch" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="avgPackage" fill="#0ea5e9" name="Avg Package" radius={[4,4,0,0]} />
              <Bar dataKey="maxPackage" fill="#f59e0b" name="Max Package" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Package Distribution */}
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Package Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={packages}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="bucket" stroke="#94a3b8" fontSize={10} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#8b5cf6" name="Students" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Year-over-Year Trends */}
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Year-over-Year Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.1)" />
              <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Line type="monotone" dataKey="placements" stroke="#6366f1" name="Placements" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="avgPackage" stroke="#10b981" name="Avg Package" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Recruiters Table */}
        <div className="glass-card" style={{ padding: 20, gridColumn: '1 / -1' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Top Recruiters</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr><th>Rank</th><th>Company</th><th>Sector</th><th>Offers</th><th>Avg Package</th><th>Max Package</th></tr></thead>
              <tbody>
                {company.map((c, i) => (
                  <tr key={c.company}>
                    <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>#{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{c.company}</td>
                    <td><span className="badge badge-primary">{c.sector}</span></td>
                    <td style={{ fontWeight: 700 }}>{c.offersMade}</td>
                    <td>₹{c.avgPackage}L</td>
                    <td>₹{c.maxPackage}L</td>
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
