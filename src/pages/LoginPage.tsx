import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Lock, User, AlertCircle, Code2 } from 'lucide-react';
import { useToast } from '../components/Toast';

export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const ok = login(username, password);
    if (!ok) {
      setError('Invalid username or password. Please try again.');
      toast('error', 'Login Failed', 'Invalid username or password.');
    } else {
      toast('success', 'Login Successful', 'Welcome back to AttendEase!');
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-bg" />
      <div className="login-card">
        <div className="login-logo">
          <div className="icon-wrap">
            <GraduationCap size={32} color="white" />
          </div>
          <h1>AttendEase</h1>
          <p>Student Attendance Management System</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && (
            <div className="login-error">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="username">Username</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                id="username"
                type="text"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="Enter your username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                id="password"
                type="password"
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            id="btn-login"
            type="submit"
            className="btn btn-accent btn-lg"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="animate-spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} />
                Signing in...
              </>
            ) : 'Sign In'}
          </button>
        </form>

        {/* Sign Up Link */}
        <div style={{
          marginTop: 20,
          textAlign: 'center',
          paddingTop: 20,
          borderTop: '1px solid var(--border)',
          fontSize: 13,
          color: 'var(--text-secondary)'
        }}>
          Don't have an account?{' '}
          <Link
            to="/signup"
            id="link-signup"
            style={{
              color: 'var(--primary-light)',
              fontWeight: 600,
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}
            onMouseOver={e => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseOut={e => (e.currentTarget.style.color = 'var(--primary-light)')}
          >
            Create an account
          </Link>
        </div>

        {/* Developer Credit */}
        <div style={{
          marginTop: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          fontSize: 11,
          color: 'var(--text-muted)',
        }}>
          <Code2 size={12} />
          Developed by{' '}
          <span style={{ fontWeight: 700, color: 'var(--primary-light)' }}>Christian Achera</span>
        </div>
      </div>
    </div>
  );
}
