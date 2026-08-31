import React from 'react';

function HighlightedText({ text, spans }) {
  if (!text) return null;
  
  // A naive highlighting approach for the prototype: 
  // We simply replace terms with styled spans.
  // We must handle overlaps carefully, but for simple prototype we do successive replace.
  
  let htmlText = text;
  
  if (spans.HAZARD) {
    spans.HAZARD.forEach(h => {
      // case insensitive replace
      const regex = new RegExp(`(${h})`, 'gi');
      htmlText = htmlText.replace(regex, '<span style="background-color: rgba(245, 158, 11, 0.2); border-bottom: 2px solid #f59e0b; font-weight: 500;">$1</span>');
    });
  }
  
  if (spans.BARRIER_FAILURE) {
    spans.BARRIER_FAILURE.forEach(b => {
      const regex = new RegExp(`(${b})`, 'gi');
      htmlText = htmlText.replace(regex, '<span style="background-color: rgba(239, 68, 68, 0.2); border-bottom: 2px solid #ef4444; font-weight: 500;">$1</span>');
    });
  }
  
  if (spans.CONSEQUENCE) {
    spans.CONSEQUENCE.forEach(c => {
      const regex = new RegExp(`(${c})`, 'gi');
      htmlText = htmlText.replace(regex, '<span style="background-color: rgba(139, 92, 246, 0.2); border-bottom: 2px solid #8b5cf6; font-weight: 500;">$1</span>');
    });
  }

  return (
    <div>
      <div style={{ fontSize: '1.1rem', lineHeight: '1.6' }} dangerouslySetInnerHTML={{ __html: htmlText }} />
      
      <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ width: '12px', height: '12px', backgroundColor: 'rgba(245, 158, 11, 0.2)', border: '1px solid #f59e0b', display: 'inline-block' }}></span> Hazard
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ width: '12px', height: '12px', backgroundColor: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', display: 'inline-block' }}></span> Barrier Failure
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ width: '12px', height: '12px', backgroundColor: 'rgba(139, 92, 246, 0.2)', border: '1px solid #8b5cf6', display: 'inline-block' }}></span> Consequence
        </span>
      </div>
    </div>
  );
}

export default HighlightedText;
