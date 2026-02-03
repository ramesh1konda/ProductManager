import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Outlet, useNavigate } from 'react-router-dom';
import ProductList from './components/ProductList';
import ProductForm from './components/ProductForm';
import ProductFilter from './components/ProductFilter';
import { adminAPI } from './services/api';
import AdminConsole from './components/AdminConsole';
import './App.css';

function HomePage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');

  return (
    <div className="app landing">
      <div className="landing-content">
        <div className="landing-brand">Product Manager</div>
        <div className="landing-search">
          <ProductFilter onFilterChange={setFilter} inputClassName="landing-search-input" />
        </div>
        {!filter && (
          <p className="landing-helper">Search for a product to get started.</p>
        )}
      </div>
      {filter && (
        <div className="landing-results">
          <ProductList filter={filter} />
        </div>
      )}
    </div>
  );
}

function AppLayout() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [provider, setProvider] = useState('google');
  const [step, setStep] = useState('login');
  const [loginValues, setLoginValues] = useState({ email: '', password: '' });
  const [totpCode, setTotpCode] = useState('');
  const [enrollmentCode, setEnrollmentCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  const issuer = 'Product Manager';
  const accountLabel = 'admin@example.com';
  const sharedSecretKey = 'JBSWY3DPEHPK3PXP';
  const otpAuthUri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountLabel)}?secret=${sharedSecretKey}&issuer=${encodeURIComponent(issuer)}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(otpAuthUri)}`;

  const canLogin = useMemo(() => loginValues.email && loginValues.password, [loginValues]);
  const canSubmitTotp = useMemo(() => totpCode.length >= 6, [totpCode]);
  const sessionTimeoutMs = 15 * 60 * 1000;

  useEffect(() => {
    const stored = window.localStorage.getItem('pm.session');
    if (stored) {
      try {
        setSession(JSON.parse(stored));
      } catch (error) {
        window.localStorage.removeItem('pm.session');
      }
    }
  }, []);

  useEffect(() => {
    if (session) {
      window.localStorage.setItem('pm.session', JSON.stringify(session));
    } else {
      window.localStorage.removeItem('pm.session');
    }
  }, [session]);

  const handleLogout = useCallback((options = {}) => {
    const { expired = false } = options;
    window.localStorage.removeItem('pm.session');
    setSession(null);
    setProvider('google');
    setStep('login');
    setLoginValues({ email: '', password: '' });
    setTotpCode('');
    setEnrollmentCode('');
    setSessionExpired(expired);
    navigate('/');
  }, [navigate]);

  useEffect(() => {
    if (!session) {
      return undefined;
    }

    const updateLastActive = () => {
      const next = { ...session, lastActiveAt: Date.now() };
      setSession(next);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    const handleActivity = () => {
      updateLastActive();
    };

    events.forEach((event) => window.addEventListener(event, handleActivity));

    const interval = window.setInterval(() => {
      const lastActiveAt = session.lastActiveAt || Date.now();
      if (Date.now() - lastActiveAt > sessionTimeoutMs) {
        handleLogout({ expired: true });
      }
    }, 60 * 1000);

    return () => {
      events.forEach((event) => window.removeEventListener(event, handleActivity));
      window.clearInterval(interval);
    };
  }, [handleLogout, session, sessionTimeoutMs]);

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    if (!canLogin) {
      return;
    }

    setIsLoading(true);
    try {
      if (provider === 'google') {
        const response = await adminAPI.login({ loginId: loginValues.email, password: loginValues.password });
        const data = response.data || {};
        setSession({
          provider: 'google',
          email: data.loginId || loginValues.email,
          supervisor: !!data.supervisor,
          lastActiveAt: Date.now()
        });
        setSessionExpired(false);
        navigate('/');
        setStep('authenticated');
      } else {
        // Placeholder: redirect to Microsoft Entra login
        setStep('microsoft');
      }
    } catch (error) {
      alert(error.response?.data?.error || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTotpSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmitTotp) {
      return;
    }

    setIsLoading(true);
    try {
      // Placeholder: verify MFA code and obtain session tokens
      setSession({ provider: 'google', email: loginValues.email, supervisor: false, lastActiveAt: Date.now() });
      setSessionExpired(false);
      navigate('/');
      setStep('authenticated');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnrollmentSubmit = async (event) => {
    event.preventDefault();
    if (enrollmentCode.length < 6) {
      return;
    }
    setIsLoading(true);
    try {
      // Placeholder: finalize enrollment via Google mfaEnrollment:finalize
      setStep('totp');
    } finally {
      setIsLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="login-header">
            <h2>Secure Sign In</h2>
            <p>Select an identity provider to continue.</p>
            {sessionExpired && (
              <p className="login-expired">Session expired. Please sign in again.</p>
            )}
          </div>
          <div className="provider-toggle">
            <button
              type="button"
              className={`provider-button ${provider === 'google' ? 'active' : ''}`}
              onClick={() => {
                setProvider('google');
                setStep('login');
              }}
            >
              Google Identity Platform
            </button>
            <button
              type="button"
              className={`provider-button ${provider === 'microsoft' ? 'active' : ''}`}
              onClick={() => {
                setProvider('microsoft');
                setStep('login');
              }}
            >
              Microsoft Entra ID
            </button>
          </div>

          {provider === 'google' && step === 'login' && (
            <form onSubmit={handleLoginSubmit} className="login-form">
              <div className="form-field">
                <label className="form-label">Email</label>
                <input
                  className="form-input"
                  type="email"
                  value={loginValues.email}
                  onChange={(event) => setLoginValues((prev) => ({ ...prev, email: event.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  value={loginValues.password}
                  onChange={(event) => setLoginValues((prev) => ({ ...prev, password: event.target.value }))}
                  required
                />
              </div>
              <div className="login-actions">
                <button className="btn-save" type="submit" disabled={!canLogin || isLoading}>
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </button>
                <button
                  className="btn-cancel"
                  type="button"
                  onClick={() => setStep('enroll')}
                >
                  Enroll MFA Device
                </button>
              </div>
            </form>
          )}

          {provider === 'google' && step === 'enroll' && (
            <form onSubmit={handleEnrollmentSubmit} className="login-form">
              <div className="qr-container">
                <img src={qrImageUrl} alt="Authenticator QR" className="qr-image" />
                <div className="qr-caption">
                  Scan with Google Authenticator or Microsoft Authenticator.
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Authenticator Setup Code</label>
                <input
                  className="form-input"
                  type="text"
                  value={enrollmentCode}
                  onChange={(event) => setEnrollmentCode(event.target.value)}
                  placeholder="Enter the 6-digit code"
                />
              </div>
              <div className="login-helper">
                Use the QR code from Google enrollment start endpoint to configure your authenticator.
              </div>
              <div className="login-actions">
                <button className="btn-save" type="submit" disabled={isLoading}>
                  {isLoading ? 'Confirming...' : 'Confirm Enrollment'}
                </button>
                <button className="btn-cancel" type="button" onClick={() => setStep('login')}>
                  Back to Sign In
                </button>
              </div>
            </form>
          )}

          {provider === 'google' && step === 'totp' && (
            <form onSubmit={handleTotpSubmit} className="login-form">
              <div className="form-field">
                <label className="form-label">Authenticator Code</label>
                <input
                  className="form-input"
                  type="text"
                  value={totpCode}
                  onChange={(event) => setTotpCode(event.target.value)}
                  placeholder="6-digit code"
                />
              </div>
              <div className="login-helper">
                Enter the 6-digit code from Google or Microsoft Authenticator.
              </div>
              <div className="login-actions">
                <button className="btn-save" type="submit" disabled={!canSubmitTotp || isLoading}>
                  {isLoading ? 'Verifying...' : 'Verify Code'}
                </button>
                <button className="btn-cancel" type="button" onClick={() => setStep('login')}>
                  Back to Sign In
                </button>
              </div>
            </form>
          )}

          {provider === 'microsoft' && (
            <div className="login-provider-info">
              <p>
                Microsoft Entra ID authentication uses a hosted login experience. We will redirect you to
                Microsoft to complete sign-in and MFA.
              </p>
              <button className="btn-save" type="button" onClick={() => {
                setSession({ provider: 'microsoft', supervisor: false, lastActiveAt: Date.now() });
                navigate('/');
              }}>
                Continue to Microsoft Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <nav className="top-nav">
        <div className="nav-brand">Product Manager</div>
        <div className="nav-links">
          <NavLink to="/" end className="nav-link">
            Products
          </NavLink>
          {session?.supervisor && (
            <NavLink to="/admin" className="nav-link">
              Administration
            </NavLink>
          )}
          <button className="nav-link nav-button" type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </nav>
      <Outlet context={{ session }} />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/product/new" element={<ProductForm />} />
          <Route path="/product/:productId" element={<ProductForm />} />
          <Route path="/admin" element={<AdminConsole />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
