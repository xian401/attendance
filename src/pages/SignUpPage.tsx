import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap, Lock, User, AlertCircle, CheckCircle,
  Mail, Eye, EyeOff, Code2, ArrowLeft,
  ShieldCheck, BookOpen, RefreshCw
} from 'lucide-react';
import { registerUser, usernameExists } from '../store/data';
import ConfirmDialog from '../components/ConfirmDialog';

// ─── Main Sign Up Page ────────────────────────────────────────────────────────

export default function SignUpPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: '',
    role: 'teacher' as const,
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  // Password strength
  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'var(--danger)', 'var(--warning)', 'var(--accent)', 'var(--success)'][strength];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Full name is required.'); return; }
    if (form.name.trim().length < 2) { setError('Please enter your full name.'); return; }
    if (!form.username.trim()) { setError('Username is required.'); return; }
    if (form.username.trim().length < 3) { setError('Username must be at least 3 characters.'); return; }
    if (!/^[a-zA-Z0-9_]+$/.test(form.username.trim())) { setError('Username can only contain letters, numbers, and underscores.'); return; }
    if (usernameExists(form.username.trim())) { setError('That username is already taken. Please choose another one.'); return; }
    if (!form.password) { setError('Password is required.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }

    setShowConfirmDialog(true);
  };

  const handleConfirmSubmit = async () => {
    setShowConfirmDialog(false);
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    try {
      registerUser(form.name.trim(), form.username.trim(), form.password, form.role);
      setSuccess(true);
      await new Promise(r => setTimeout(r, 1500));
      navigate('/login');
    } catch (err) {
      setError('An error occurred while creating your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg" />
      <div className="login-card" style={{ maxWidth: 480 }}>

        {/* Back link */}
        <Link to="/login" id="link-back-login" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontSize: 12, color: 'var(--text-muted)', textDecoration: 'none',
          marginBottom: 20, transition: 'color 0.2s'
        }}
          onMouseOver={e => (e.currentTarget.style.color = 'var(--text-primary)')}
          onMouseOut={e => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          <ArrowLeft size={14} /> Back to Sign In
        </Link>

        <div className="login-logo">
          <div className="icon-wrap">
            <GraduationCap size={32} color="white" />
          </div>
          <h1>Create Account</h1>
          <p>Register to access AttendEase</p>
        </div>

        {success ? (
          <div style={{ textAlign: 'center', padding: '28px 0', animation: 'popIn 0.4s ease' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'var(--success-bg)', border: '2px solid var(--success)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: '0 0 24px rgba(16,185,129,0.3)'
            }}>
              <CheckCircle size={36} color="var(--success)" />
            </div>
            <p style={{ fontWeight: 800, fontSize: 18, color: 'var(--success)', fontFamily: 'Plus Jakarta Sans' }}>Account created!</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>Redirecting to sign in...</p>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            {error && (
              <div className="login-error">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input id="signup-name" type="text" className="form-input"
                  style={{ paddingLeft: 38 }} placeholder="e.g. Juan dela Cruz"
                  value={form.name} onChange={e => set('name', e.target.value)}
                  required autoComplete="name" />
              </div>
            </div>

            {/* Username */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-username">Username</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input id="signup-username" type="text" className="form-input"
                  style={{ paddingLeft: 38 }} placeholder="Choose a unique username"
                  value={form.username}
                  onChange={e => set('username', e.target.value.replace(/\s/g, ''))}
                  required autoComplete="username" />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input id="signup-password" type={showPass ? 'text' : 'password'}
                  className="form-input" style={{ paddingLeft: 38, paddingRight: 40 }}
                  placeholder="Min. 6 characters" value={form.password}
                  onChange={e => set('password', e.target.value)} required autoComplete="new-password" />
                <button type="button" onClick={() => setShowPass(v => !v)} tabIndex={-1}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.password && (
                <div style={{ marginTop: 6 }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 3, borderRadius: 2,
                        background: i <= strength ? strengthColor : 'var(--bg-500)',
                        transition: 'background 0.3s'
                      }} />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, color: strengthColor, fontWeight: 600 }}>{strengthLabel}</span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-confirm">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input id="signup-confirm" type={showConfirm ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingLeft: 38, paddingRight: 40, borderColor: form.confirmPassword && form.password !== form.confirmPassword ? 'var(--danger)' : undefined }}
                  placeholder="Re-enter your password" value={form.confirmPassword}
                  onChange={e => set('confirmPassword', e.target.value)}
                  required autoComplete="new-password" />
                <button type="button" onClick={() => setShowConfirm(v => !v)} tabIndex={-1}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <span style={{ fontSize: 11, color: 'var(--danger)' }}>Passwords do not match</span>
              )}
            </div>

            <button id="btn-create-account" type="submit"
              className="btn btn-accent btn-lg"
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
              disabled={loading}>
              {loading ? (
                <>
                  <span className="animate-spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} />
                  Creating account...
                </>
              ) : 'Create Account'}
            </button>
          </form>
        )}

        {/* Sign In Link */}
        <div style={{ marginTop: 20, textAlign: 'center', paddingTop: 20, borderTop: '1px solid var(--border)', fontSize: 13, color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" id="link-go-signin"
            style={{ color: 'var(--primary-light)', fontWeight: 600, textDecoration: 'none', transition: 'color 0.2s' }}
            onMouseOver={e => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseOut={e => (e.currentTarget.style.color = 'var(--primary-light)')}>
            Sign In
          </Link>
        </div>

        {/* Developer Credit */}
        <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)' }}>
          <Code2 size={12} />
          Developed by{' '}
          <span style={{ fontWeight: 700, color: 'var(--primary-light)' }}>Christian Achera</span>
        </div>
      </div>

      <ConfirmDialog
        open={showConfirmDialog}
        title="Create Account"
        message={`Are you sure you want to create an account for ${form.name}?`}
        variant="info"
        confirmLabel="Proceed"
        onConfirm={handleConfirmSubmit}
        onCancel={() => setShowConfirmDialog(false)}
      />
    </div>
  );
}
