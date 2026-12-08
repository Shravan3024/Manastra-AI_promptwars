import { useRef, useEffect, useState, useMemo } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import heroImg from '../assets/hero-ai.png';

/* ── Typing code with syntax highlighting ── */
const codeLines = [
  { tokens: [{ t: 'import', c: '#c678dd' }, { t: ' { ManastraAI }', c: '#e5c07b' }, { t: ' from', c: '#c678dd' }, { t: " '@manastra/core'", c: '#98c379' }] },
  { tokens: [{ t: 'import', c: '#c678dd' }, { t: ' { InterviewEngine }', c: '#e5c07b' }, { t: ' from', c: '#c678dd' }, { t: " './ai-engine'", c: '#98c379' }] },
  { tokens: [{ t: '', c: '#abb2bf' }] },
  { tokens: [{ t: 'const', c: '#c678dd' }, { t: ' ai', c: '#e06c75' }, { t: ' = ', c: '#abb2bf' }, { t: 'new', c: '#c678dd' }, { t: ' ManastraAI', c: '#e5c07b' }, { t: '({', c: '#abb2bf' }] },
  { tokens: [{ t: '  model', c: '#e06c75' }, { t: ': ', c: '#abb2bf' }, { t: "'gpt-4-turbo'", c: '#98c379' }, { t: ',', c: '#abb2bf' }] },
  { tokens: [{ t: '  mode', c: '#e06c75' }, { t: ': ', c: '#abb2bf' }, { t: "'career-intelligence'", c: '#98c379' }] },
  { tokens: [{ t: '})', c: '#abb2bf' }] },
  { tokens: [{ t: '', c: '#abb2bf' }] },
  { tokens: [{ t: 'async function', c: '#c678dd' }, { t: ' analyzeCandidate', c: '#61afef' }, { t: '(resume) {', c: '#abb2bf' }] },
  { tokens: [{ t: '  const', c: '#c678dd' }, { t: ' skills', c: '#e06c75' }, { t: ' = ', c: '#abb2bf' }, { t: 'await', c: '#c678dd' }, { t: ' ai.', c: '#abb2bf' }, { t: 'extractSkills', c: '#61afef' }, { t: '(resume)', c: '#abb2bf' }] },
  { tokens: [{ t: '  const', c: '#c678dd' }, { t: ' score', c: '#e06c75' }, { t: ' = ', c: '#abb2bf' }, { t: 'await', c: '#c678dd' }, { t: ' ai.', c: '#abb2bf' }, { t: 'computeATS', c: '#61afef' }, { t: '(skills)', c: '#abb2bf' }] },
  { tokens: [{ t: '  return', c: '#c678dd' }, { t: ' { readiness: score.', c: '#abb2bf' }, { t: 'overall', c: '#e06c75' }, { t: ' }', c: '#abb2bf' }] },
  { tokens: [{ t: '}', c: '#abb2bf' }] },
];

function TypedCode() {
  const [vis, setVis] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setVis(v => (v >= codeLines.length ? 0 : v + 1)), 550);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="hs-code">
      <div className="hs-code-bar">
        <span className="hs-d hs-d-r" /><span className="hs-d hs-d-y" /><span className="hs-d hs-d-g" />
        <span className="hs-code-name">career-engine.ts</span>
      </div>
      <div className="hs-code-body">
        {codeLines.slice(0, vis).map((line, i) => (
          <div key={i} className="hs-cl">
            <span className="hs-ln">{i + 1}</span>
            {line.tokens.map((tok, j) => <span key={j} style={{ color: tok.c }}>{tok.t}</span>)}
            {i === vis - 1 && <span className="hs-cur">|</span>}
          </div>
        ))}
      </div>
      <div className="hs-term">
        <div><span style={{color:'#4edea2'}}>✓</span> AI Engine initialized</div>
        <div><span style={{color:'#4F7CFF'}}>→</span> Analyzing candidate...</div>
        <div className="hs-term-blink"><span style={{color:'#e5c07b'}}>⟳</span> Generating roadmap</div>
      </div>
    </div>
  );
}

/* ── Particles ── */
function Particles() {
  const ps = useMemo(() => Array.from({ length: 35 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    s: Math.random() * 2.5 + 1, dur: Math.random() * 12 + 8, del: Math.random() * 6,
  })), []);
  return (
    <div className="hs-particles">
      {ps.map(p => <div key={p.id} className="hs-p" style={{
        left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s,
        animationDuration: `${p.dur}s`, animationDelay: `${p.del}s`,
      }} />)}
    </div>
  );
}

/* ── Float Card wrapper ── */
function FC({ children, cls, delay = 0, dur = 4 }) {
  return (
    <motion.div className={`hs-fc ${cls}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: [0, -10, 0] }}
      transition={{ opacity: { duration: 0.8, delay }, y: { duration: dur, repeat: Infinity, ease: 'easeInOut', delay } }}
      whileHover={{ scale: 1.06, boxShadow: '0 0 30px rgba(79,124,255,0.15)' }}
    >{children}</motion.div>
  );
}

/* ════════════════════════════════════════
   MAIN HERO SCENE
   ════════════════════════════════════════ */
export default function HeroScene() {
  const ref = useRef(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });

  // Parallax layers
  const l1x = useTransform(sx, [-1, 1], [-6, 6]);
  const l1y = useTransform(sy, [-1, 1], [-6, 6]);
  const l2x = useTransform(sx, [-1, 1], [-14, 14]);
  const l2y = useTransform(sy, [-1, 1], [-14, 14]);
  const l3x = useTransform(sx, [-1, 1], [-20, 20]);
  const l3y = useTransform(sy, [-1, 1], [-20, 20]);

  useEffect(() => {
    const h = (e) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    window.addEventListener('mousemove', h);
    return () => window.removeEventListener('mousemove', h);
  }, [mx, my]);

  return (
    <div className="hs-wrap" ref={ref}>
      {/* ── BG Layer: orbs + particles ── */}
      <div className="hs-bg-layer">
        <div className="hs-orb hs-orb-1" />
        <div className="hs-orb hs-orb-2" />
        <div className="hs-orb hs-orb-3" />
        <Particles />
      </div>

      {/* ── Layer 1: Hero boy image (MAIN FOCAL POINT) ── */}
      <motion.div className="hs-img-layer" style={{ x: l1x, y: l1y }}>
        <img src={heroImg} alt="Student coding with AI assistant" className="hs-hero-img" />
        <div className="hs-img-glow" />
      </motion.div>

      {/* ── Layer 2: Code editor overlay (on the laptop) ── */}
      <motion.div className="hs-code-layer" style={{ x: l1x, y: l1y }}>
        <TypedCode />
      </motion.div>

      {/* ── Layer 3: AI Hologram ── */}
      <motion.div className="hs-holo-layer" style={{ x: l2x, y: l2y }}>
        <div className="hs-holo">
          <div className="hs-holo-ring hs-hr-1" />
          <div className="hs-holo-ring hs-hr-2" />
          <div className="hs-holo-ring hs-hr-3" />
          <div className="hs-holo-core">
            <div className="hs-holo-eye" /><div className="hs-holo-eye" />
            <div className="hs-holo-mouth" />
          </div>
          <div className="hs-holo-aura" />
        </div>
        <motion.div className="hs-bubble"
          animate={{ opacity: [0, 1, 1, 0], y: [8, 0, 0, 8] }}
          transition={{ duration: 5, repeat: Infinity, times: [0, 0.1, 0.8, 1] }}>
          <span>Here's an optimized solution!</span>
        </motion.div>
      </motion.div>

      {/* ── Layer 4: Floating cards (deepest parallax) ── */}
      <motion.div className="hs-cards" style={{ x: l3x, y: l3y }}>
        <FC cls="hs-c-mock" delay={0.2} dur={4.5}>
          <div className="hs-c-label">Mock Interview Score</div>
          <div className="hs-c-score">96<span>%</span></div>
          <div className="hs-c-bar"><div style={{ width: '96%' }} /></div>
          <div className="hs-c-sub">↑ 12% from last week</div>
        </FC>

        <FC cls="hs-c-ats" delay={0.5} dur={5}>
          <div className="hs-c-label">ATS Resume Score</div>
          <div className="hs-ats-ring">
            <svg viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" stroke="rgba(79,124,255,0.12)" strokeWidth="4" fill="none" />
              <circle cx="40" cy="40" r="34" stroke="url(#hsG)" strokeWidth="4" fill="none"
                strokeDasharray="213.6" strokeDashoffset="17" strokeLinecap="round"
                style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }} />
              <defs><linearGradient id="hsG"><stop offset="0%" stopColor="#4F7CFF" /><stop offset="100%" stopColor="#00D9FF" /></linearGradient></defs>
            </svg>
            <span>92</span>
          </div>
          <div style={{ color: '#4edea2', fontSize: 11, fontWeight: 700, textAlign: 'center' }}>Excellent</div>
          <div style={{ color: '#475569', fontSize: 9, textAlign: 'center' }}>Top 8% of applicants</div>
        </FC>

        <FC cls="hs-c-skill" delay={0.8} dur={4}>
          <div className="hs-c-label">Skill Strength</div>
          {[{ n: 'DSA', w: 88 }, { n: 'System Design', w: 72 }, { n: 'React', w: 80 }, { n: 'Core CS', w: 65 }, { n: 'DBMS', w: 70 }].map(s => (
            <div key={s.n} className="hs-sk-row"><span>{s.n}</span><div className="hs-sk-bar"><div style={{ width: `${s.w}%` }} /></div></div>
          ))}
        </FC>

        <FC cls="hs-c-rec" delay={1.1} dur={5.5}>
          <div className="hs-c-label">Recommended for You</div>
          <div style={{ fontWeight: 700, fontSize: 14, marginTop: 4 }}>Software Engineer</div>
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Match: <span style={{ color: '#4edea2' }}>94%</span></div>
          <div className="hs-c-bar" style={{ marginTop: 6 }}><div style={{ width: '94%', background: 'linear-gradient(90deg,#4F7CFF,#4edea2)' }} /></div>
        </FC>

        <FC cls="hs-c-goal" delay={1.4} dur={4.8}>
          <div className="hs-c-label">Today's Goal</div>
          <div className="hs-goal-list">
            <div className="hs-goal-done">✓ DSA Practice</div>
            <div>□ System Design</div>
            <div>□ Mock Interview</div>
          </div>
          <div className="hs-goal-ft"><span className="hs-goal-n">2/3</span><span className="hs-goal-t">Completed</span></div>
        </FC>
      </motion.div>
    </div>
  );
}
