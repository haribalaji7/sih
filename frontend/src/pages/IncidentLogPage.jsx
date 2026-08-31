import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowUpDown } from 'lucide-react';

function IncidentLogPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination & Sorting state
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const itemsPerPage = 25;

  useEffect(() => {
    // Fetch all reports to handle client-side pagination & sorting
    fetch('http://localhost:5000/reports/?limit=1000')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setReports(data);
        } else {
          console.error("Expected array but got:", data);
          setReports([]);
        }
      })
      .catch(err => {
        console.error("Fetch failed:", err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedReports = React.useMemo(() => {
    let sortable = [...reports];
    if (sortConfig.key) {
      sortable.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        
        if (sortConfig.key === 'date') {
          aValue = new Date(aValue).getTime();
          bValue = new Date(bValue).getTime();
        } else if (sortConfig.key === 'is_sif_potential') {
          aValue = aValue ? 1 : 0;
          bValue = bValue ? 1 : 0;
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortable;
  }, [reports, sortConfig]);

  const totalPages = Math.ceil(sortedReports.length / itemsPerPage);
  const currentReports = sortedReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const SortableHeader = ({ label, sortKey }) => (
    <th 
      style={{ padding: '1rem', cursor: 'pointer', userSelect: 'none' }} 
      onClick={() => handleSort(sortKey)}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
        {label}
        <ArrowUpDown size={14} color="var(--text-secondary)" />
      </div>
    </th>
  );

  return (
    <div style={{ padding: '2rem' }}>
      <header style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={24} /> Incident Log
        </h1>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          Showing all {reports.length} reports
        </div>
      </header>
      
      {error && <div style={{ color: 'var(--safety-orange)', marginBottom: '1rem' }}>Error loading reports: {error}</div>}
      
      <div className="panel" style={{ overflow: 'auto' }}>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <SortableHeader label="Date" sortKey="date" />
              <SortableHeader label="Site" sortKey="site" />
              <th style={{ padding: '1rem' }}>LSR Tag</th>
              <SortableHeader label="SIF" sortKey="is_sif_potential" />
              <th style={{ padding: '1rem' }}>Text</th>
              <th style={{ padding: '1rem' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td colSpan="7" style={{ padding: '1rem' }}>
                    <div style={{ height: '20px', backgroundColor: '#e2e8f0', borderRadius: '4px', animation: 'pulse 2s infinite' }}></div>
                  </td>
                </tr>
              ))
            ) : currentReports.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <FileText size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                  <div>No reports found for this filter</div>
                </td>
              </tr>
            ) : (
              currentReports.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td className="data-text" style={{ padding: '1rem' }}>#{r.id}</td>
                  <td className="data-text" style={{ padding: '1rem' }}>{new Date(r.date).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem', fontWeight: 500 }}>{r.site}</td>
                  <td style={{ padding: '1rem' }}>{r.life_saving_rule}</td>
                  <td style={{ padding: '1rem' }}>
                    {r.is_sif_potential ? <span className="sif-alert">Yes</span> : 'No'}
                  </td>
                  <td style={{ padding: '1rem', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {r.text}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <Link to={`/reports/${r.id}`} className="button">View</Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {!loading && totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem', alignItems: 'center' }}>
          <button 
            className="button" 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span style={{ fontSize: '0.875rem' }}>Page {currentPage} of {totalPages}</span>
          <button 
            className="button" 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default IncidentLogPage;
