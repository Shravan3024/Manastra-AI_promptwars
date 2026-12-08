import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, User } from 'lucide-react';
import logoIcon from '../assets/logo/manastra-icon.png';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mn-auth-page">
      <div className="mn-auth-bg">
        <div className="mn-blob mn-blob-1" />
        <div className="mn-blob mn-blob-2" />
        <div className="mn-grid-overlay" />
      </div>

      <nav className="mn-auth-nav">
        <Link to="/" className="mn-logo">
          <img src={logoIcon} alt="Manastra AI" style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'cover', boxShadow: '0 0 12px rgba(99,102,241,0.3)' }} />
          <span className="mn-logo-text">Manastra AI</span>
        </Link>
        <div className="mn-auth-nav-links">
          <Link to="/login" className="mn-btn-ghost">Log in</Link>
          <Link to="/signup" className="mn-btn-primary" style={{ padding: '8px 18px', fontSize: 13 }}>Sign up</Link>
        </div>
      </nav>

      <motion.div className="mn-auth-center"
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>

        <div className="mn-auth-card">
          <div className="mn-auth-card-glow" />

          <div className="mn-auth-header">
            <div className="mn-auth-icon-wrap"><UserPlus size={24} /></div>
            <h1>Create Your Account</h1>
            <p>Start your AI-powered career journey today</p>
          </div>

          {error && (
            <motion.div className="mn-auth-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="mn-auth-form">
            <div className="mn-auth-field">
              <User size={16} className="mn-auth-field-icon" />
              <input type="text" placeholder="Full Name" value={name}
                onChange={e => setName(e.target.value)} required />
            </div>

            <div className="mn-auth-field">
              <Mail size={16} className="mn-auth-field-icon" />
              <input type="email" placeholder="Email address" value={email}
                onChange={e => setEmail(e.target.value)} required />
            </div>

            <div className="mn-auth-field">
              <Lock size={16} className="mn-auth-field-icon" />
              <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password}
                onChange={e => setPassword(e.target.value)} required />
              <button type="button" className="mn-auth-eye" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button type="submit" className="mn-auth-submit" disabled={loading}>
              {loading ? <span className="mn-auth-spinner" /> : <>Create Account <ArrowRight size={16} /></>}
            </button>
          </form>

          <div className="mn-auth-divider"><span>or</span></div>

          <div className="mn-auth-footer-text">
            Already have an account? <Link to="/login">Log in</Link>
          </div>
        </div>

        <div className="mn-auth-trust">
          <Sparkles size={14} /> Join 10,000+ students building their future
        </div>
      </motion.div>
    </div>
  );
}
