import React from 'react';
import { Link } from 'react-router-dom';
import { Link2 } from 'lucide-react';

function SimilarIncidents({ incidents }) {
  if (!incidents || incidents.length === 0) {
    return <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No highly similar incidents found.</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {incidents.map((inc, i) => (
        <div key={inc.id} style={{ border: '1px solid var(--border-color)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', backgroundColor: '#fcfcfc' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Link to={`/reports/${inc.id}`} style={{ fontWeight: 600, color: 'var(--charcoal)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Link2 size={16} /> Report #{inc.id}
            </Link>
            <span className="data-text" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', backgroundColor: '#eee', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
              Sim: {inc.similarity}
            </span>
          </div>
          <div style={{ fontSize: '0.875rem', lineHeight: '1.4' }}>
            {inc.text}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', backgroundColor: '#e2e8f0', color: 'var(--charcoal)', borderRadius: '2px', fontWeight: 500 }}>
              {inc.life_saving_rule}
            </span>
            {inc.is_sif_potential && (
              <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', backgroundColor: 'rgba(232, 93, 37, 0.1)', color: 'var(--safety-orange)', borderRadius: '2px', fontWeight: 600 }}>
                SIF
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default SimilarIncidents;
