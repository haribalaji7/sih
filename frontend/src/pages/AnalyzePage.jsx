import React, { useState } from 'react';
import { FileText, Send, AlertTriangle, Target, Activity } from 'lucide-react';
import HighlightedText from '../components/HighlightedText';
import WhatIfPanel from '../components/WhatIfPanel';
import SimilarIncidents from '../components/SimilarIncidents';

function AnalyzePage() {
  const [text, setText] = useState('');
  const [site, setSite] = useState('Duliajan');
  const [activity, setActivity] = useState('Pipeline maintenance');
  const [reportType, setReportType] = useState('Near-Miss');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('http://localhost:5000/reports/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text, 
          site, 
          activity: activity.toLowerCase(),
          report_type: reportType
        })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        setResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <header style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={24} /> Submit New Report
        </h1>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          Ingest a new report and analyze for SIF potential instantly.
        </div>
      </header>

      <div className="panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Site</label>
            <select 
              value={site} 
              onChange={e => setSite(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border-color)', fontFamily: 'var(--font-ui)' }}
            >
              <option>Duliajan</option>
              <option>Moran</option>
              <option>Digboi</option>
              <option>Naharkatia</option>
              <option>Tinsukia</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Activity</label>
            <select 
              value={activity} 
              onChange={e => setActivity(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border-color)', fontFamily: 'var(--font-ui)' }}
            >
              <option>Pipeline maintenance</option>
              <option>Confined-space entry</option>
              <option>Electrical work</option>
              <option>Material handling</option>
              <option>Hot work</option>
              <option>Driving</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Report Type</label>
            <select 
              value={reportType} 
              onChange={e => setReportType(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border-color)', fontFamily: 'var(--font-ui)' }}
            >
              <option>Near-Miss</option>
              <option>UA</option>
              <option>UC</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Report Description (Free-text)</label>
          <textarea
            style={{ width: '100%', height: '150px', padding: '1rem', border: '1px solid var(--border-color)', fontFamily: 'var(--font-ui)', resize: 'vertical' }}
            placeholder="Enter HSSE report here (e.g., Worker inside confined space but buddy nai. Atmosphere not tested, CO present.)"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            className="button primary" 
            onClick={handleAnalyze}
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? (
              <>
                <svg className="spinner" style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25"></circle>
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <><Send size={16} /> Submit & Analyze</>
            )}
          </button>
        </div>
      </div>

      {/* Results Panel */}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.5s ease-out' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Analysis Results</h2>
            {result.is_sif_potential ? (
              <div style={{ background: 'var(--safety-orange)', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={20} /> SIF POTENTIAL
              </div>
            ) : (
              <div style={{ background: '#10b981', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                NON-SIF
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div className="panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Target size={18} /> Extracted Entities & Text
                </h3>
                <div style={{ marginBottom: '1.5rem' }}>
                  <HighlightedText text={text} spans={result.spans} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Life-Saving Rule</div>
                    <div style={{ fontWeight: 600 }}>{result.life_saving_rule}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>SIF Confidence</div>
                    <div className="data-text">{result.classification?.sif_score?.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {result.is_sif_potential && result.whatif && (
                <div className="panel" style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Activity size={18} /> Escalation Simulator
                  </h3>
                  <WhatIfPanel whatif={result.whatif} hazard={result.spans?.HAZARD?.[0]} barrier_failed={result.spans?.BARRIER_FAILURE?.[0]} />
                </div>
              )}
              {result.barrier_impact && (
                <div className="panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--safety-orange)', backgroundColor: 'rgba(232, 93, 37, 0.05)' }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Barrier Health Impact</h3>
                  <div style={{ fontSize: '0.875rem' }}>
                    The <strong style={{textTransform: 'capitalize'}}>{result.barrier_impact.barrier}</strong> barrier at <strong>{result.barrier_impact.site}</strong> just received a health index penalty of <strong className="sif-alert">{result.barrier_impact.delta}</strong> due to this reported failure.
                  </div>
                </div>
              )}
              <div className="panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Similar Historical Incidents</h3>
                <SimilarIncidents incidents={result.similar_incidents} />
              </div>
            </div>
          </div>
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}

export default AnalyzePage;
