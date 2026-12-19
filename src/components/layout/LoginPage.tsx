import React, { useState } from 'react';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { EOS_CONFIG } from '../../config/constants';
import { isRemoteGasMode } from '../../services/apiClient';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [loginId, setLoginId] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanedId = loginId.trim().toUpperCase();
    if (!cleanedId) {
      setError('Enter your Admin-issued User ID.');
      return;
    }
    if (!/^\d{6}$/.test(pin)) {
      setError('Enter your 6-digit numeric PIN.');
      return;
    }
    setSubmitting(true);
    const result = await login(cleanedId, pin);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      setPin('');
    }
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-label="BALSONS EOS V2 Sign In">
        <div className="login-brand">
          <img
            src="/assets/balsons-logo.jpg"
            alt="BALSONS Heavy Lift & Shift"
            className="login-logo"
          />
          <div>
            <h1 className="login-title">{EOS_CONFIG.systemName}</h1>
            <p className="login-subtitle">
              {EOS_CONFIG.siteName} · Enterprise Command Platform
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} noValidate>
          <div className="form-field">
            <label htmlFor="login-user-id" className="form-label">
              User ID <span className="req">*</span>
            </label>
            <input
              id="login-user-id"
              name="loginId"
              type="text"
              autoComplete="username"
              autoCapitalize="characters"
              placeholder="e.g. ADMIN"
              className="input mono"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value.toUpperCase())}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-pin" className="form-label">
              6-Digit PIN <span className="req">*</span>
            </label>
            <input
              id="login-pin"
              name="pin"
              type="password"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              autoComplete="current-password"
              placeholder="••••••"
              className="input pin-input"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={submitting}
              required
            />
            <span className="form-hint">
              Admin-issued User ID &amp; masked 6-digit numeric PIN. 5 failures trigger a 15-minute lockout.
            </span>
          </div>

          {error && (
            <div className="login-error" role="alert" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ width: '100%' }}>
            <Lock size={16} />
            {submitting ? 'Verifying…' : 'Sign In Securely'}
          </button>
        </form>

        <div className="login-notice">
          <ShieldCheck size={16} color="#0097B2" style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            Authorised personnel only. No self-registration or public sign-in. All access attempts are audited.
          </span>
        </div>

        {!isRemoteGasMode && EOS_CONFIG.environment === 'TEST' && (
          <div className="login-test-hint">
            <strong>Isolated TEST Mode</strong> · Seeded Admin: <span className="mono">ADMIN</span> / PIN{' '}
            <span className="mono">123456</span> (stored as salted SHA-256 hash; never displayed inside app).
          </div>
        )}

        <div className="login-footer">
          <span>{EOS_CONFIG.brandPrefix}-{EOS_CONFIG.projectCode} · FY {EOS_CONFIG.defaultFy}</span>
          <span>{EOS_CONFIG.timezone}</span>
        </div>
      </section>
    </main>
  );
};
