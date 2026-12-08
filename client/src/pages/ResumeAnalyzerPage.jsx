import { useState, useRef } from 'react';
import { apiFetch } from '../utils/api';
import { FaCloudUploadAlt, FaFilePdf, FaSpinner, FaCheckCircle, FaExclamationTriangle, FaChartPie, FaLightbulb } from 'react-icons/fa';

export default function ResumeAnalyzerPage() {
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === 'application/pdf') {
      setFile(selected);
      setError('');
    } else {
      setFile(null);
      setError('Please upload a valid PDF file.');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type === 'application/pdf') {
      setFile(dropped);
      setError('');
    } else {
      setError('Please drop a valid PDF file.');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError('');
    setResults(null);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const data = await apiFetch('/resume/analyze', {
        method: 'POST',
        body: formData
      });

      setResults(data);
    } catch (err) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="page-container">
      <div className="section-title">
        <FaChartPie style={{ marginRight: 8, color: 'var(--primary)' }} />
        NLP Resume Analyzer
      </div>
      
      {!results && (
        <div className="bento-grid">
          <div className="glass-card bento-item" style={{ gridColumn: 'span 12', textAlign: 'center', padding: '60px 20px' }}>
            <h2 style={{ marginBottom: 16 }}>Upload Your Resume</h2>
            <p style={{ color: 'var(--on-surface-variant)', marginBottom: 32 }}>Our AI will extract your skills, calculate an ATS compatibility score, and give you actionable feedback.</p>
            
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              style={{
                border: '2px dashed var(--outline)',
                borderRadius: '20px',
                padding: '40px',
                cursor: 'pointer',
                background: file ? 'rgba(70, 72, 212, 0.05)' : 'transparent',
                transition: 'all 0.3s ease',
                maxWidth: '600px',
                margin: '0 auto'
              }}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="application/pdf" 
                style={{ display: 'none' }} 
              />
              
              {file ? (
                <div>
                  <FaFilePdf size={48} color="#ee7d77" style={{ marginBottom: 16 }} />
                  <h3 style={{ marginBottom: 8 }}>{file.name}</h3>
                  <p style={{ color: 'var(--on-surface-variant)', fontSize: 14 }}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div>
                  <FaCloudUploadAlt size={64} color="var(--primary)" style={{ marginBottom: 16, opacity: 0.8 }} />
                  <h3 style={{ marginBottom: 8 }}>Drag & Drop your PDF here</h3>
                  <p style={{ color: 'var(--on-surface-variant)', fontSize: 14 }}>Or click to browse files</p>
                </div>
              )}
            </div>

            {error && <div style={{ color: 'var(--error)', marginTop: 20, fontWeight: 600 }}>{error}</div>}

            <button 
              className="btn-cta" 
              onClick={handleAnalyze} 
              disabled={!file || analyzing}
              style={{ marginTop: 32, padding: '16px 48px', fontSize: 18, opacity: (!file || analyzing) ? 0.5 : 1 }}
            >
              {analyzing ? (
                <><FaSpinner className="fa-spin" style={{ marginRight: 8 }} /> Analyzing using Groq LLM...</>
              ) : 'Analyze Resume'}
            </button>
          </div>
        </div>
      )}

      {results && (
        <div className="bento-grid">
          
          <div className="glass-card bento-item" style={{ gridColumn: 'span 4', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h3 style={{ color: 'var(--on-surface-variant)', marginBottom: 24 }}>ATS Compatibility Score</h3>
            <div style={{ position: 'relative', width: '160px', height: '160px', margin: '0 auto' }}>
              <svg width="160" height="160" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="70" fill="none" stroke="var(--surface-container-highest)" strokeWidth="12" />
                <circle 
                  cx="80" cy="80" r="70" 
                  fill="none" 
                  stroke={results.ats_score >= 80 ? 'var(--primary)' : results.ats_score >= 50 ? '#f59e0b' : 'var(--error)'} 
                  strokeWidth="12" 
                  strokeDasharray={`${2 * Math.PI * 70}`} 
                  strokeDashoffset={`${2 * Math.PI * 70 * (1 - results.ats_score / 100)}`} 
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s ease-out', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
              </svg>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <span style={{ fontSize: 36, fontWeight: 900, color: 'var(--on-surface)' }}>{results.ats_score}</span>
                <span style={{ fontSize: 14, color: 'var(--on-surface-variant)', fontWeight: 600 }}>/ 100</span>
              </div>
            </div>
            <button className="btn-cta-outline" onClick={() => setResults(null)} style={{ marginTop: 32 }}>Analyze Another Resume</button>
          </div>

          <div className="glass-card bento-item" style={{ gridColumn: 'span 8' }}>
            <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><FaCheckCircle color="var(--primary)"/> Extracted Skills</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
              {results.skills?.map((skill, i) => (
                <span key={i} style={{ padding: '8px 16px', background: 'rgba(70, 72, 212, 0.1)', color: 'var(--on-surface)', borderRadius: '20px', fontSize: 14, fontWeight: 600, border: '1px solid rgba(70, 72, 212, 0.2)' }}>
                  {skill}
                </span>
              ))}
              {(!results.skills || results.skills.length === 0) && <span style={{ color: 'var(--on-surface-variant)' }}>No technical skills found.</span>}
            </div>

            <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><FaExclamationTriangle color="#f59e0b"/> Missing Industry Skills</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {results.missing_skills?.map((skill, i) => (
                <span key={i} style={{ padding: '8px 16px', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--on-surface)', borderRadius: '20px', fontSize: 14, fontWeight: 600, border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="glass-card bento-item" style={{ gridColumn: 'span 12' }}>
            <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><FaLightbulb color="#ee7d77"/> Keyword Analysis & Feedback</h3>
            <p style={{ color: 'var(--on-surface-variant)', fontSize: 16, lineHeight: 1.6, marginBottom: 24 }}>
              {results.keywords_analysis}
            </p>

            <h4 style={{ marginBottom: 16, color: 'var(--on-surface)' }}>Actionable Improvements:</h4>
            <ul style={{ listStyleType: 'none', padding: 0 }}>
              {results.improvement_feedback?.map((feedback, i) => (
                <li key={i} style={{ marginBottom: 12, paddingLeft: 24, position: 'relative', color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>
                  <span style={{ position: 'absolute', left: 0, top: 4, color: 'var(--primary)' }}>•</span>
                  {feedback}
                </li>
              ))}
            </ul>
          </div>

        </div>
      )}
    </div>
  );
}

