import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { AlertTriangle, Activity, ShieldAlert } from 'lucide-react';

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [siteRanking, setSiteRanking] = useState([]);
  const [lsrBreakdown, setLsrBreakdown] = useState([]);
  const [decliningBarriers, setDecliningBarriers] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/dashboard/')
      .then(res => res.json())
      .then(data => setStats(data));

    fetch('http://localhost:5000/dashboard/site-ranking')
      .then(res => res.json())
      .then(data => setSiteRanking(data));

    fetch('http://localhost:5000/dashboard/lsr-breakdown')
      .then(res => res.json())
      .then(data => setLsrBreakdown(data));

    fetch('http://localhost:5000/barriers/')
      .then(res => res.json())
      .then(data => {
        const declining = data.filter(b => b.trend === 'down').slice(0, 5);
        setDecliningBarriers(declining);
      });
  }, []);

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <header style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Activity size={24} /> System Overview
        </h1>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          Real-time aggregated view of SIF potential and barrier health.
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <div className="panel" style={{ padding: '1rem', borderBottom: '3px solid #0B2545' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase' }}>Total Reports</div>
          <div className="data-text" style={{ fontSize: '2rem', marginTop: '0.5rem' }}>
            {stats ? stats.total_reports : <div style={{ height: '32px', width: '60px', backgroundColor: '#e2e8f0', borderRadius: '4px', animation: 'pulse 2s infinite' }}></div>}
          </div>
        </div>
        <div className="panel" style={{ padding: '1rem', borderBottom: '3px solid var(--safety-orange)' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <AlertTriangle size={14} color="var(--safety-orange)" /> SIF Potential
          </div>
          <div className="data-text sif-alert" style={{ fontSize: '2rem', marginTop: '0.5rem' }}>
            {stats ? stats.sif_potential : <div style={{ height: '32px', width: '60px', backgroundColor: '#e2e8f0', borderRadius: '4px', animation: 'pulse 2s infinite' }}></div>}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* LSR Breakdown Chart */}
        <div className="panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>Life-Saving Rule Violations</h2>
          <div style={{ height: '300px' }}>
            {!stats ? (
              <div style={{ height: '100%', backgroundColor: '#e2e8f0', borderRadius: '4px', animation: 'pulse 2s infinite' }}></div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lsrBreakdown} layout="vertical" margin={{ left: 50, right: 30 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="rule" type="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-primary)', fontSize: 12 }} />
                  <RechartsTooltip cursor={{fill: '#f0f0f0'}} contentStyle={{ borderRadius: 0, border: '1px solid var(--border-color)' }} />
                  <Bar dataKey="count" barSize={20}>
                    {
                      lsrBreakdown.map((entry, index) => {
                        const maxCount = Math.max(...lsrBreakdown.map(d => d.count));
                        return <Cell key={`cell-${index}`} fill={entry.count === maxCount ? "#E85D25" : "#0B2545"} />;
                      })
                    }
                    <LabelList dataKey="count" position="right" fill="var(--text-secondary)" fontSize={12} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Site Ranking Table */}
          <div className="panel" style={{ padding: '1.5rem', overflow: 'auto' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>Site SIF Density</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.5rem' }}>Site</th>
                  <th style={{ padding: '0.5rem' }}>Total</th>
                  <th style={{ padding: '0.5rem' }}>SIF</th>
                  <th style={{ padding: '0.5rem' }}>Density</th>
                </tr>
              </thead>
              <tbody>
                {!stats ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td colSpan="4" style={{ padding: '0.75rem 0.5rem' }}>
                        <div style={{ height: '20px', backgroundColor: '#e2e8f0', borderRadius: '4px', animation: 'pulse 2s infinite' }}></div>
                      </td>
                    </tr>
                  ))
                ) : siteRanking.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      <Activity size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                      <div>No site data found</div>
                    </td>
                  </tr>
                ) : (
                  siteRanking.map((site, i) => (
                    <tr key={site.site} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.75rem 0.5rem', fontWeight: 500 }}>{site.site}</td>
                      <td className="data-text" style={{ padding: '0.75rem 0.5rem' }}>{site.total_reports}</td>
                      <td className="data-text" style={{ padding: '0.75rem 0.5rem' }}>{site.sif_reports}</td>
                      <td className="data-text" style={{ padding: '0.75rem 0.5rem', color: i === 0 ? 'var(--safety-orange)' : 'inherit' }}>
                        {site.sif_density}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Declining Barriers */}
          <div className="panel" style={{ padding: '1.5rem', overflow: 'auto' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={18} color="var(--safety-orange)" /> Declining Barrier Health
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.5rem' }}>Barrier</th>
                  <th style={{ padding: '0.5rem' }}>Site</th>
                  <th style={{ padding: '0.5rem' }}>Index</th>
                  <th style={{ padding: '0.5rem' }}>Trend</th>
                </tr>
              </thead>
              <tbody>
                {!stats ? (
                  Array(3).fill(0).map((_, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td colSpan="4" style={{ padding: '0.75rem 0.5rem' }}>
                        <div style={{ height: '20px', backgroundColor: '#e2e8f0', borderRadius: '4px', animation: 'pulse 2s infinite' }}></div>
                      </td>
                    </tr>
                  ))
                ) : decliningBarriers.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      <ShieldAlert size={32} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                      <div>No declining barriers found</div>
                    </td>
                  </tr>
                ) : (
                  decliningBarriers.map((item, i) => (
                    <tr key={`${item.barrier}-${item.site}`} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.75rem 0.5rem', fontWeight: 500, textTransform: 'capitalize' }}>{item.barrier}</td>
                      <td style={{ padding: '0.75rem 0.5rem' }}>{item.site}</td>
                      <td className="data-text" style={{ padding: '0.75rem 0.5rem' }}>{item.health_index.toFixed(2)}</td>
                      <td style={{ padding: '0.75rem 0.5rem', color: 'var(--safety-orange)', fontWeight: 600 }}>↘</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}} />
    </div>
  );
}

export default DashboardPage;

