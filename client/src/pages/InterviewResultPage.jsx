import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Radar } from 'react-chartjs-2';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js';
import { apiFetch } from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { FaCheckCircle, FaTimesCircle, FaLightbulb, FaBolt, FaComments, FaArrowRight } from 'react-icons/fa';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

function Ring({ value, size = 140, stroke = 10, color = '#6366f1' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
      </svg>
      <div style={{ position: 'absolute', fontSize: size * 0.22, fontWeight: 900, color: 'var(--on-surface)' }}>
        {value}%
      </div>
    </div>
  );
}

function ScoreBar({ label, value, max = 10, color = '#6366f1' }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
        <span style={{ color: 'var(--on-surface)' }}>{label}</span>
        <span style={{ color }}>{value}/{max}</span>
      </div>
      <div style={{ height: 6, borderRadius: 4, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}aa)`, borderRadius: 4, transition: 'width 0.8s ease' }} />
      </div>
    </div>
  );
}

export default function InterviewResultPage() {
  const { sessionId } = useParams();
  const { theme } = useTheme();
  const [data, setData] = useState(null);
  const [expandedQ, setExpandedQ] = useState(null);

  useEffect(() => {
    apiFetch(`/interviews/results/${sessionId}`).then(setData).catch(console.error);
  }, [sessionId]);

  if (!data) return <div className="loading-screen">Loading results...</div>;

  const { rows, avg, level, dimensions, totalFillers } = data;
  const overallPct = Math.round((avg / 10) * 100);
  const isLight = theme === 'light';
  const emerald = isLight ? '#006C49' : '#4edea2';
  const purple = '#6366f1';
  const amber = '#f59e0b';

  const ringColor = overallPct >= 70 ? emerald : overallPct >= 40 ? amber : '#ef4444';

  // Radar chart
  const dim = dimensions || {};
  const radarData = {
    labels: ['Technical', 'Communication', 'Clarity', 'Confidence', 'Problem Solving', 'Completeness'],
    datasets: [{
      label: 'Your Score',
      data: [dim.technical || 0, dim.communication || 0, dim.clarity || 0, dim.confidence || 0, dim.problemSolving || 0, dim.completeness || 0],
      backgroundColor: 'rgba(99,102,241,0.15)',
      borderColor: purple,
      pointBackgroundColor: purple,
      borderWidth: 2
    }]
  };
  const radarOpts = {
    responsive: true, maintainAspectRatio: false,
    scales: { r: { beginAtZero: true, max: 10, ticks: { stepSize: 2, display: false }, grid: { color: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)' }, pointLabels: { color: isLight ? '#374151' : '#d1d5db', font: { size: 11, weight: 600 } } } },
    plugins: { legend: { display: false }, tooltip: { enabled: true } }
  };

  return (
    <div className="page-container" style={{ maxWidth: 1100 }}>

      {/* Hero */}
      <div className="dash-hero dash-fade dash-fade-1" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: purple, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Interview Analysis</div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: 'var(--on-surface)', marginBottom: 6 }}>
            {rows[0]?.jobRole || 'Interview'} — {rows[0]?.difficulty || ''}
          </h1>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: 13, marginBottom: 12 }}>
            {rows.length} questions evaluated · Level: <strong style={{ color: emerald }}>{level}</strong>
          </p>
          <span className="dash-badge" style={{ background: `${ringColor}15`, borderColor: `${ringColor}30`, color: ringColor }}>
            {overallPct >= 70 ? '🏆 Strong Performance' : overallPct >= 40 ? '📈 Room to Grow' : '🎯 Keep Practicing'}
          </span>
        </div>
        <Ring value={overallPct} size={150} stroke={12} color={ringColor} />
      </div>

      {/* Stats + Radar row */}
      <div className="dash-fade dash-fade-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Radar */}
        <div className="glass-card">
          <div className="dash-section-title"><FaBolt style={{ color: purple }} /> 6-Dimension Analysis</div>
          <div style={{ height: 260 }}><Radar data={radarData} options={radarOpts} /></div>
        </div>

        {/* Score Breakdown */}
        <div className="glass-card">
          <div className="dash-section-title"><FaBolt style={{ color: emerald }} /> Score Breakdown</div>
          <ScoreBar label="Technical Accuracy" value={dim.technical || 0} color={purple} />
          <ScoreBar label="Communication" value={dim.communication || 0} color="#38bdf8" />
          <ScoreBar label="Clarity" value={dim.clarity || 0} color={emerald} />
          <ScoreBar label="Confidence" value={dim.confidence || 0} color={amber} />
          <ScoreBar label="Problem Solving" value={dim.problemSolving || 0} color="#f472b6" />
          <ScoreBar label="Completeness" value={dim.completeness || 0} color="#a78bfa" />

          {/* Communication analytics */}
          <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 12, background: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.03)', border: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)'}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <FaComments style={{ color: '#38bdf8', fontSize: 13 }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface)' }}>Communication</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>
              Filler words detected: <strong style={{ color: totalFillers > 5 ? '#ef4444' : emerald }}>{totalFillers || 0}</strong>
              {totalFillers > 5 ? ' — Try reducing filler words for clarity.' : ' — Good fluency!'}
            </div>
          </div>
        </div>
      </div>

      {/* Per-question cards */}
      <div className="dash-fade dash-fade-3">
        <div className="dash-section-title" style={{ marginBottom: 16 }}>📝 Detailed Question Analysis</div>
        {rows.map((r, i) => {
          const expanded = expandedQ === i;
          const qPct = Math.round(((r.aiScore || 0) / 10) * 100);
          const qColor = qPct >= 70 ? emerald : qPct >= 40 ? amber : '#ef4444';
          return (
            <div key={i} className="glass-card" style={{ marginBottom: 14, cursor: 'pointer' }} onClick={() => setExpandedQ(expanded ? null : i)}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--on-surface)', marginBottom: 4 }}>Q{i+1}. {r.question}</div>
                  <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>{r.aiFeedback}</div>
                </div>
                <div style={{ textAlign: 'center', flexShrink: 0, marginLeft: 16 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: qColor }}>{r.aiScore}/10</div>
                  <div style={{ fontSize: 10, color: 'var(--on-surface-variant)', fontWeight: 600 }}>SCORE</div>
                </div>
              </div>

              {/* Concept tags */}
              {r.expectedConcepts?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                  {r.expectedConcepts.map((c, j) => {
                    const matched = (r.matchedConcepts || []).some(m => m.toLowerCase() === c.toLowerCase());
                    return (
                      <span key={j} style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                        background: matched ? `${emerald}15` : 'rgba(239,68,68,0.08)',
                        border: `1px solid ${matched ? `${emerald}30` : 'rgba(239,68,68,0.2)'}`,
                        color: matched ? emerald : '#ef4444',
                        display: 'flex', alignItems: 'center', gap: 4
                      }}>
                        {matched ? <FaCheckCircle size={9} /> : <FaTimesCircle size={9} />} {c}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Expanded details */}
              {expanded && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)'}` }}>
                  {/* Your answer */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', marginBottom: 4 }}>Your Answer</div>
                    <div style={{ fontSize: 13, color: 'var(--on-surface)', lineHeight: 1.6, padding: '10px 14px', borderRadius: 10, background: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)' }}>
                      {r.userAnswer || <em className="text-muted">No answer given</em>}
                    </div>
                  </div>

                  {/* Ideal answer */}
                  {r.idealAnswer && (
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: emerald, textTransform: 'uppercase', marginBottom: 4 }}>✨ Ideal Answer</div>
                      <div style={{ fontSize: 13, color: 'var(--on-surface)', lineHeight: 1.6, padding: '10px 14px', borderRadius: 10, background: `${emerald}08`, border: `1px solid ${emerald}15` }}>
                        {r.idealAnswer}
                      </div>
                    </div>
                  )}

                  {/* Mini score bars */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <ScoreBar label="Technical" value={r.technicalScore || 0} color={purple} />
                    <ScoreBar label="Communication" value={r.communicationScore || 0} color="#38bdf8" />
                    <ScoreBar label="Clarity" value={r.clarityScore || 0} color={emerald} />
                    <ScoreBar label="Confidence" value={r.confidenceScore || 0} color={amber} />
                  </div>

                  {/* Improvements */}
                  {r.improvements?.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: amber, textTransform: 'uppercase', marginBottom: 6 }}>
                        <FaLightbulb style={{ marginRight: 4 }} /> Improvements
                      </div>
                      {r.improvements.map((tip, k) => (
                        <div key={k} style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginBottom: 4, paddingLeft: 12, borderLeft: `2px solid ${amber}40` }}>
                          {tip}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Expand hint */}
              <div style={{ textAlign: 'center', marginTop: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--on-surface-variant)', fontWeight: 600 }}>
                  {expanded ? '▲ Collapse' : '▼ Click to expand details'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="dash-fade dash-fade-4" style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 24, flexWrap: 'wrap' }}>
        <Link to="/interview-select" className="btn-cta" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          Start New Interview <FaArrowRight size={12} />
        </Link>
        <Link to="/dashboard" className="btn-cta-outline">
          🔙 Back to Dashboard
        </Link>
        <Link to="/recommendations" className="btn-cta-outline" style={{ borderColor: `${emerald}40`, color: emerald }}>
          📊 View Recommendations
        </Link>
      </div>
    </div>
  );
}

