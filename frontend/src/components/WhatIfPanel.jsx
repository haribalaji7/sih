import React from 'react';

function WhatIfPanel({ whatif, hazard, barrier_failed }) {
  if (!whatif) return null;

  return (
    <div>
      <div style={{ marginBottom: '1rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
        "{whatif.label}"
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
            <span>First Aid</span>
            <span className="data-text">{whatif.first_aid}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${whatif.first_aid}%`, height: '100%', backgroundColor: '#3b82f6' }}></div>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
            <span>LTI (Lost Time Incident)</span>
            <span className="data-text">{whatif.lti}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${whatif.lti}%`, height: '100%', backgroundColor: '#f59e0b' }}></div>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem', fontWeight: 600 }}>
            <span>Fatal</span>
            <span className="data-text" style={{ color: 'var(--safety-orange)' }}>{whatif.fatal}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${whatif.fatal}%`, height: '100%', backgroundColor: 'var(--safety-orange)' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WhatIfPanel;
