import { useRef, useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, useInView } from 'framer-motion';
import { Mic, FileText, Brain, Lightbulb, Map, BarChart3, User, TrendingUp, Route, Briefcase, ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import { FaLinkedinIn, FaTwitter, FaInstagram, FaYoutube } from 'react-icons/fa';
import heroAiImg from '../assets/hero-ai.png';
import logoIcon from '../assets/logo/manastra-icon.png';
import HeroScene from '../components/HeroScene';

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } };
const stagger = { visible: { transition: { staggerChildren: 0.12 } } };

function Section({ children, className = '', id }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.section ref={ref} id={id} className={`mn-section ${className}`}
      initial="hidden" animate={inView ? 'visible' : 'hidden'} variants={stagger}>
      {children}
    </motion.section>
  );
}

const companies = ['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro', 'Deloitte', 'Adobe'];
const features = [
  { icon: <Mic size={28} />, title: 'AI Mock Interviews', desc: 'Real-time AI interviews with voice analysis and smart feedback.' },
  { icon: <FileText size={28} />, title: 'Resume Analyzer', desc: 'Get ATS score, keyword insights, and improvement suggestions.' },
  { icon: <Brain size={28} />, title: 'Aptitude & Logical Reasoning', desc: 'Practice company-specific tests and track your performance.' },
  { icon: <Lightbulb size={28} />, title: 'Smart Recommendations', desc: 'Personalized career paths, skill learning, and job recommendations.' },
  { icon: <Map size={28} />, title: 'Skill Roadmaps', desc: 'Curated roadmaps to help you learn and grow step-by-step.' },
  { icon: <BarChart3 size={28} />, title: 'Global Talent Insights', desc: 'Stay ahead with in-demand skills and real market analytics.' },
];
const steps = [
  { icon: <User size={24} />, title: 'Create Your Profile', desc: 'Upload resume and add your skills to get started.' },
  { icon: <FileText size={24} />, title: 'Assess & Practice', desc: 'Take tests, practice mock interviews, and improve.' },
  { icon: <TrendingUp size={24} />, title: 'Get AI Insights', desc: 'Receive AI-powered insights and performance analysis.' },
  { icon: <Route size={24} />, title: 'Follow Roadmap', desc: 'Follow personalized roadmap to strengthen your skills.' },
  { icon: <Briefcase size={24} />, title: 'Crack Your Dream Job', desc: 'Get job-ready and land your dream role.' },
];
const testimonials = [
  { name: 'Aditya S.', role: 'Software Engineer at TCS', text: "Manastra AI's mock interviews are insanely close to real interviews. The feedback I got helped me crack TCS in my first attempt!", rating: 5 },
  { name: 'Sneha K.', role: 'Data Analyst at Wipro', text: 'The resume analyzer showed me exactly what I was missing. My ATS score jumped from 64 to 92 in just one week!', rating: 5 },
];
const stats = [
  { value: '10K+', label: 'Students Trained' },
  { value: '95%', label: 'ATS Score Improvement' },
  { value: '50+', label: 'Company Mock Tests' },
  { value: '10K+', label: 'Interviews Conducted' },
];

function AnimatedCounter({ value }) {
  const [display, setDisplay] = useState('0');
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const num = parseInt(value.replace(/[^0-9]/g, ''));
    const suffix = value.replace(/[0-9]/g, '');
    let start = 0;
    const dur = 2000;
    const step = Math.max(1, Math.floor(num / 60));
    const timer = setInterval(() => {
      start += step;
      if (start >= num) { start = num; clearInterval(timer); }
      setDisplay(start.toLocaleString() + suffix);
    }, dur / 60);
    return () => clearInterval(timer);
  }, [inView, value]);
  return <span ref={ref}>{display}</span>;
}

export default function LandingPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => { await logout(); navigate('/'); };

  const navLinks = [
    { label: 'Home', href: '#hero' },
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Success Stories', href: '#testimonials' },
    { label: 'About', href: '#stats' },
    { label: 'Contact', href: '#cta' },
  ];

  return (
    <div className="mn-landing">
      {/* Animated BG */}
      <div className="mn-bg-effects">
        <div className="mn-blob mn-blob-1" />
        <div className="mn-blob mn-blob-2" />
        <div className="mn-blob mn-blob-3" />
        <div className="mn-grid-overlay" />
      </div>

      {/* NAVBAR */}
      <nav className={`mn-nav ${scrolled ? 'mn-nav-scrolled' : ''}`}>
        <div className="mn-nav-inner">
          <Link to="/" className="mn-logo">
            <img src={logoIcon} alt="Manastra AI" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'cover', boxShadow: '0 0 12px rgba(99,102,241,0.3)' }} />
            <span className="mn-logo-text">Manastra AI</span>
          </Link>
          <div className={`mn-nav-links ${mobileMenu ? 'mn-nav-links-open' : ''}`}>
            {navLinks.map(l => (
              <a key={l.label} href={l.href} className="mn-nav-link" onClick={() => setMobileMenu(false)}>{l.label}</a>
            ))}
          </div>
          <div className="mn-nav-actions">
            {user ? (
              <>
                <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="mn-btn-ghost">Dashboard</Link>
                <button onClick={handleLogout} className="mn-btn-ghost">Log out</button>
              </>
            ) : (
              <>
                <Link to="/admin-login" className="mn-btn-ghost">Admin</Link>
                <Link to="/login" className="mn-btn-ghost">Log in</Link>
                <Link to="/signup" className="mn-btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  Get Started <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>
          <button className="mn-hamburger" onClick={() => setMobileMenu(!mobileMenu)}>
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="mn-hero" id="hero">
        <div className="mn-hero-inner">
          <motion.div className="mn-hero-left" initial="hidden" animate="visible" variants={stagger}>
            <motion.div className="mn-hero-badge" variants={fadeUp}>
              <Sparkles size={14} /> AI-Powered Career Intelligence
            </motion.div>
            <motion.h1 className="mn-hero-title" variants={fadeUp}>
              Build Future-Ready<br />Careers with<br /><span className="mn-gradient-text">Manastra AI</span>
            </motion.h1>
            <motion.p className="mn-hero-subtitle" variants={fadeUp}>
              AI-powered learning, mock interviews, resume analysis,<br />
              and smart recommendations — everything you need<br />
              to crack your dream job.
            </motion.p>
            <motion.div className="mn-hero-btns" variants={fadeUp}>
              <Link to="/signup" className="mn-btn-primary mn-btn-lg">Start Learning Now <ArrowRight size={18} /></Link>
              <a href="#features" className="mn-btn-outline mn-btn-lg">Explore Platform <ChevronRight size={18} /></a>
            </motion.div>
            <motion.div className="mn-hero-social-proof" variants={fadeUp}>
              <div className="mn-avatars">
                {[1, 2, 3, 4].map(i => <div key={i} className="mn-avatar" style={{ background: `hsl(${i * 60 + 200}, 70%, 60%)` }} />)}
              </div>
              <span>10K+ students already growing their careers with <strong>Manastra AI</strong></span>
            </motion.div>
          </motion.div>

          <motion.div className="mn-hero-right" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: 0.3 }}>
            <HeroScene />
          </motion.div>
        </div>
      </section>

      {/* COMPANIES MARQUEE */}
      <Section id="companies" className="mn-companies-section">
        <motion.p variants={fadeUp} className="mn-companies-label">Trusted by students placed in</motion.p>
        <motion.div variants={fadeUp} className="mn-marquee-wrap">
          <div className="mn-marquee">
            {companies.concat(companies).concat(companies).map((c, i) => (
              <div key={i} className="mn-company-item">{c}</div>
            ))}
          </div>
        </motion.div>
      </Section>

      {/* FEATURES */}
      <Section id="features">
        <motion.h2 variants={fadeUp} className="mn-section-title">Everything You Need to <span className="mn-gradient-text">Succeed</span></motion.h2>
        <div className="mn-features-grid">
          {features.map((f, i) => (
            <motion.div key={i} variants={fadeUp} className="mn-feature-card">
              <div className="mn-feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <div className="mn-feature-arrow"><ArrowRight size={16} /></div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* HOW IT WORKS */}
      <Section id="how-it-works">
        <motion.h2 variants={fadeUp} className="mn-section-title">How <span className="mn-gradient-text">Manastra AI</span> Works</motion.h2>
        <div className="mn-steps-grid">
          {steps.map((s, i) => (
            <motion.div key={i} variants={fadeUp} className="mn-step-card">
              <div className="mn-step-num">{String(i + 1).padStart(2, '0')}</div>
              <div className="mn-step-icon">{s.icon}</div>
              <h4>{s.title}</h4>
              <p>{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* STATS + TESTIMONIALS */}
      <Section id="testimonials">
        <div className="mn-stats-testimonials">
          <div className="mn-stats-side">
            {stats.map((s, i) => (
              <motion.div key={i} variants={fadeUp} className="mn-stat-card">
                <div className="mn-stat-icon">{[<BarChart3 size={20} />, <TrendingUp size={20} />, <Brain size={20} />, <Mic size={20} />][i]}</div>
                <div className="mn-stat-value"><AnimatedCounter value={s.value} /></div>
                <div className="mn-stat-label">{s.label}</div>
              </motion.div>
            ))}
          </div>
          <div className="mn-testimonials-side">
            <motion.h2 variants={fadeUp} className="mn-section-title" style={{ textAlign: 'left', marginBottom: 24 }}>Loved by <span className="mn-gradient-text">Students</span></motion.h2>
            <div className="mn-testimonial-slider">
              {testimonials.map((t, i) => (
                <motion.div key={i} className={`mn-testimonial-card ${i === activeTestimonial ? 'mn-testimonial-active' : ''}`}
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: i === activeTestimonial ? 1 : 0.3, x: 0 }} transition={{ duration: 0.5 }}>
                  <div className="mn-quote-mark">❝</div>
                  <p>{t.text}</p>
                  <div className="mn-testimonial-author">
                    <div className="mn-testimonial-avatar">{t.name[0]}</div>
                    <div>
                      <strong>{t.name}</strong>
                      <span>{t.role}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="mn-testimonial-dots">
              {testimonials.map((_, i) => (
                <button key={i} className={`mn-dot ${i === activeTestimonial ? 'mn-dot-active' : ''}`} onClick={() => setActiveTestimonial(i)} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section id="cta" className="mn-cta-section">
        <motion.div variants={fadeUp} className="mn-cta-banner">
          <div className="mn-cta-glow" />
          <div className="mn-cta-icon"><Sparkles size={32} /></div>
          <h2>Ready to Accelerate Your Career?</h2>
          <p>Join thousands of students who are building better careers with AI.</p>
          <Link to="/signup" className="mn-btn-cta">Start Your Free Trial <ArrowRight size={18} /></Link>
        </motion.div>
      </Section>

      {/* FOOTER */}
      <footer className="mn-footer">
        <div className="mn-footer-inner">
          <div className="mn-footer-brand">
            <div className="mn-logo" style={{ marginBottom: 12 }}>
              <img src={logoIcon} alt="Manastra AI" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'cover', boxShadow: '0 0 12px rgba(99,102,241,0.3)' }} />
              <span className="mn-logo-text">Manastra AI</span>
            </div>
            <p>AI-Powered Learning & Career<br />Intelligence Platform for Engineers.</p>
          </div>
          <div className="mn-footer-col">
            <h4>Product</h4>
            <a href="#features">Features</a>
            <a href="#how-it-works">Roadmaps</a>
            <a href="#stats">Pricing</a>
          </div>
          <div className="mn-footer-col">
            <h4>Company</h4>
            <a href="#stats">About Us</a>
            <a href="#testimonials">Careers</a>
            <a href="#cta">Contact Us</a>
          </div>
          <div className="mn-footer-col">
            <h4>Resources</h4>
            <a href="#features">Interview Guide</a>
            <a href="#features">Resume Guide</a>
            <a href="#features">Aptitude Guide</a>
          </div>
          <div className="mn-footer-col">
            <h4>Connect with us</h4>
            <div className="mn-social-links">
              <a href="#"><FaLinkedinIn size={18} /></a>
              <a href="#"><FaTwitter size={18} /></a>
              <a href="#"><FaInstagram size={18} /></a>
              <a href="#"><FaYoutube size={18} /></a>
            </div>
          </div>
        </div>
        <div className="mn-footer-bottom">
          <span>© 2026 Manastra AI. All rights reserved.</span>
          <div>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

