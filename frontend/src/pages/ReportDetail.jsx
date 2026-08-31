import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Activity, Target } from 'lucide-react';
import HighlightedText from '../components/HighlightedText';
import WhatIfPanel from '../components/WhatIfPanel';
import SimilarIncidents from '../components/SimilarIncidents';

function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/reports/${id}`)
      .then(res => res.json())
      .then(data => setReport(data))
      .catch(err => console.error(err));
  }, [id]);

  if (!report) return <div style={{ padding: '2rem' }}>Loading report...</div>;

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <header style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <Link to="/incident-log" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '1rem', fontSize: '0.875rem' }}>
          <ArrowLeft size={16} /> Back to Log
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
              Report <span className="data-text">#{report.id}</span>
            </h1>
            <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              <span className="data-text">{new Date(report.date).toLocaleString()}</span>
              <span>•</span>
              <span style={{ fontWeight: 500 }}>{report.site}</span>
              <span>•</span>
              <span style={{ textTransform: 'capitalize' }}>{report.activity}</span>
              <span>•</span>
              <span>{report.report_type}</span>
            </div>
          </div>
          {report.is_sif_potential && (
            <div style={{ background: 'var(--safety-orange)', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={20} /> SIF POTENTIAL
            </div>
          )}
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Highlighted Text Panel */}
          <div className="panel" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Target size={18} /> Extracted Entities & Text
            </h2>
            <div style={{ marginBottom: '1.5rem' }}>
              <HighlightedText text={report.text} spans={report.spans} />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Life-Saving Rule</div>
                <div style={{ fontWeight: 600 }}>{report.life_saving_rule}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>SIF Confidence</div>
                <div className="data-text">{report.sif_score.toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* Feedback loop (Bonus feature) */}
          {report.is_sif_potential && (
            <div className="panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(232, 93, 37, 0.05)', borderLeft: '4px solid var(--safety-orange)' }}>
              <div>
                <div style={{ fontWeight: 600 }}>Verify AI Classification</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Is this correctly tagged as SIF potential?</div>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="button primary" onClick={() => fetch(`http://localhost:5000/feedback/${report.id}`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ agree: true }) }).then(()=>alert('Feedback logged!'))}>Confirm Tag</button>
                <button className="button" onClick={() => fetch(`http://localhost:5000/feedback/${report.id}`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ agree: false }) }).then(()=>alert('Feedback logged!'))}>Reject Tag</button>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* What-If Panel */}
          {report.is_sif_potential && report.whatif && (
            <div className="panel" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={18} /> Escalation Simulator
              </h2>
              <WhatIfPanel whatif={report.whatif} hazard={report.hazard} barrier_failed={report.barrier_failed} />
            </div>
          )}

          {/* Similar Incidents */}
          <div className="panel" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Similar Historical Incidents</h2>
            <SimilarIncidents incidents={report.similar_incidents} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportDetail;
