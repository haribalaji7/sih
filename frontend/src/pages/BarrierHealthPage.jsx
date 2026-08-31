import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';

function BarrierHealthPage() {
  const [healthData, setHealthData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/barriers/')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setHealthData(data);
        } else {
          setHealthData([]);
          console.error("Expected array but got:", data);
        }
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const uniqueSites = new Set(healthData.map(d => d.site)).size;
  const uniqueBarriers = new Set(healthData.map(d => d.barrier)).size;

  return (
    <div style={{ padding: '2rem' }}>
      <header style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert size={24} /> Barrier Health Index
        </h1>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          Tracking {uniqueBarriers || 0} barriers across {uniqueSites || 0} sites
        </div>
      </header>
      
      {error && <div style={{ color: 'var(--safety-orange)', marginBottom: '1rem' }}>Error loading barriers: {error}</div>}

      <div className="panel" style={{ overflow: 'auto' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '1rem' }}>Barrier</th>
              <th style={{ padding: '1rem' }}>Site</th>
              <th style={{ padding: '1rem' }}>Health Index</th>
              <th style={{ padding: '1rem' }}>Trend</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td colSpan="4" style={{ padding: '1rem' }}>
                    <div style={{ height: '20px', backgroundColor: '#e2e8f0', borderRadius: '4px', animation: 'pulse 2s infinite' }}></div>
                  </td>
                </tr>
              ))
            ) : healthData.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <ShieldAlert size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                  <div>No barriers found</div>
                </td>
              </tr>
            ) : (
              healthData.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem', fontWeight: 500, textTransform: 'capitalize' }}>{item.barrier}</td>
                  <td style={{ padding: '1rem' }}>{item.site}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '100px', backgroundColor: '#e2e8f0', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${item.health_index * 100}%`, 
                          backgroundColor: item.health_index > 0.8 ? '#10b981' : item.health_index > 0.6 ? '#f59e0b' : 'var(--safety-orange)', 
                          height: '100%' 
                        }}></div>
                      </div>
                      <span className="data-text">{item.health_index.toFixed(2)}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', color: item.trend === 'up' ? '#10b981' : 'var(--safety-orange)', fontWeight: 600 }}>
                    {item.trend === 'up' ? '↗' : '↘'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BarrierHealthPage;
