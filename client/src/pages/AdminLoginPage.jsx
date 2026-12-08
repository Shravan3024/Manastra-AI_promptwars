import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import logoIcon from '../assets/logo/manastra-icon.png';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(email, password);
      navigate('/admin');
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
          <Link to="/login" className="mn-btn-ghost">Student Login</Link>
          <Link to="/signup" className="mn-btn-primary" style={{ padding: '8px 18px', fontSize: 13 }}>Sign up</Link>
        </div>
      </nav>

      <motion.div className="mn-auth-center"
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>

        <div className="mn-auth-card mn-auth-card-admin">
          <div className="mn-auth-card-glow mn-auth-glow-admin" />

          <div className="mn-auth-header">
            <div className="mn-auth-icon-wrap mn-auth-icon-admin"><Shield size={24} /></div>
            <h1>Admin Portal</h1>
            <p>Secure access for platform administrators</p>
          </div>

          {error && (
            <motion.div className="mn-auth-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="mn-auth-form">
            <div className="mn-auth-field">
              <Mail size={16} className="mn-auth-field-icon" />
              <input type="email" placeholder="Admin email" value={email}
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

            <button type="submit" className="mn-auth-submit mn-auth-submit-admin" disabled={loading}>
              {loading ? <span className="mn-auth-spinner" /> : <>Access Dashboard <ArrowRight size={16} /></>}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
