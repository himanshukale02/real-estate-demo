import React, { useEffect, useState } from 'react';
import { KeyRound, X } from 'lucide-react';

export default function AuthModal({ isOpen, initialMode = 'login', onAuth, onClose }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
    }
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const submitForm = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onAuth(mode, { name, email, phone, password });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail, demoPassword) => {
    setError('');
    setLoading(true);
    try {
      await onAuth('login', { email: demoEmail, password: demoPassword });
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{mode === 'login' ? 'Sign In' : 'Customer Registration'}</h3>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div
            className="tabs"
            style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr' }}
          >
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              New Customer
            </button>
          </div>

          {error && <div className="alert-banner alert-error">{error}</div>}

          <form onSubmit={submitForm}>
            {mode === 'register' && (
              <>
                <div className="form-field" style={{ marginBottom: 12 }}>
                  <label htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    className="field-input"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field" style={{ marginBottom: 12 }}>
                  <label htmlFor="auth-phone">Phone Number</label>
                  <input
                    id="auth-phone"
                    type="tel"
                    className="field-input"
                    placeholder="+91 98..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="form-field" style={{ marginBottom: 12 }}>
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                className="field-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-field" style={{ marginBottom: 18 }}>
              <label htmlFor="auth-pass">Password</label>
              <input
                id="auth-pass"
                type="password"
                className="field-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              <KeyRound size={16} />
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Customer Account'}
            </button>
          </form>

          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
            }}
          >
            <div
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--ink-muted)',
                marginBottom: 10,
              }}
            >
              Quick Demo Access
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={loading}
                onClick={() => quickLogin('priya@example.com', 'customer123')}
              >
                Demo Customer
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={loading}
                onClick={() => quickLogin('owner@havenestates.in', 'owner123')}
              >
                Business Owner
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
