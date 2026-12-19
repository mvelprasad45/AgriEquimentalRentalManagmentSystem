import { useState } from 'react';
import { ArrowRight, LoaderCircle, Tractor, X } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dashboardForRole } from '../../components/ProtectedRoute';
import AuthCard from './components/AuthCard';
import PasswordInput from './components/PasswordInput';
import RoleSelector from './components/RoleSelector';
import './Login.css';

const copy = {
  en: {
    welcome: 'Welcome back',
    subtitle: 'Sign in to continue to your AgriRent workspace.',
    identifier: 'Phone number or email',
    identifierPlaceholder: 'Enter phone number or email',
    password: 'Password',
    passwordPlaceholder: 'Enter your password',
    remember: 'Remember me',
    forgot: 'Forgot password?',
    submit: 'Sign in',
    loading: 'Signing in…',
    demo: 'Use demo account',
  },
  hi: {
    welcome: 'वापसी पर स्वागत है',
    subtitle: 'AgriRent में जारी रखने के लिए साइन इन करें।',
    identifier: 'फ़ोन नंबर या ईमेल',
    identifierPlaceholder: 'फ़ोन नंबर या ईमेल दर्ज करें',
    password: 'पासवर्ड',
    passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
    remember: 'मुझे याद रखें',
    forgot: 'पासवर्ड भूल गए?',
    submit: 'साइन इन',
    loading: 'साइन इन हो रहा है…',
    demo: 'डेमो खाते का उपयोग करें',
  },
  mr: {
    welcome: 'पुन्हा स्वागत आहे',
    subtitle: 'AgriRent सुरू ठेवण्यासाठी साइन इन करा.',
    identifier: 'फोन नंबर किंवा ईमेल',
    identifierPlaceholder: 'फोन नंबर किंवा ईमेल टाका',
    password: 'पासवर्ड',
    passwordPlaceholder: 'तुमचा पासवर्ड टाका',
    remember: 'मला लक्षात ठेवा',
    forgot: 'पासवर्ड विसरलात?',
    submit: 'साइन इन',
    loading: 'साइन इन होत आहे…',
    demo: 'डेमो खाते वापरा',
  },
};

const demoAccounts = {
  farmer: { identifier: '9876543210', password: 'farmer123' },
  admin: { identifier: 'admin@agrirent.com', password: 'admin123' },
  operator: { identifier: '9123456780', password: 'operator123' },
};

const roleLabels = { farmer: 'Farmer', admin: 'Admin', operator: 'Operator' };
const phonePattern = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { isAuthenticated, loading: authLoading, login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('farmer');
  const [language, setLanguage] = useState('en');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const t = copy[language];

  if (authLoading) return <div className="auth-loading" role="status">Loading session…</div>;
  if (isAuthenticated) return <Navigate to={dashboardForRole(role)} replace />;

  const validate = () => {
    const nextErrors = {};
    if (!identifier.trim()) nextErrors.identifier = 'Enter your phone number or email.';
    else if (!emailPattern.test(identifier.trim()) && !phonePattern.test(identifier.trim())) {
      nextErrors.identifier = 'Enter a valid phone number or email address.';
    }
    if (!password) nextErrors.password = 'Enter your password.';
    else if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    setErrors({});
    try {
      const user = await login(identifier.trim(), password, role);
      navigate(dashboardForRole(user.role), { replace: true });
    } catch (error) {
      setErrors({ form: error.message || 'Unable to sign in. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    const account = demoAccounts[role];
    setIdentifier(account.identifier);
    setPassword(account.password);
    setErrors({});
  };

  return (
    <AuthCard
      topRight={(
        <label className="auth-language-picker">
          <span className="sr-only">Language</span>
          <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Language">
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
            <option value="mr">मराठी</option>
          </select>
        </label>
      )}
    >
      <div className="auth-form-content">
        <div className="auth-mobile-brand"><Tractor size={21} /> AgriRent</div>
        <div className="auth-heading">
          <span className="auth-eyebrow">YOUR FARM, BETTER EQUIPPED</span>
          <h1>{t.welcome}, {roleLabels[role]}</h1>
          <p>{t.subtitle}</p>
        </div>

        <RoleSelector role={role} onChange={(nextRole) => { setRole(nextRole); setErrors({}); }} />

        <form className="auth-form" onSubmit={submit} noValidate>
          <div className="auth-field">
            <label htmlFor="login-identifier">{t.identifier}</label>
            <input
              id="login-identifier"
              type="text"
              inputMode="email"
              autoComplete="username"
              value={identifier}
              onChange={(event) => { setIdentifier(event.target.value); setErrors((previous) => ({ ...previous, identifier: '', form: '' })); }}
              placeholder={t.identifierPlaceholder}
              aria-invalid={Boolean(errors.identifier)}
              aria-describedby={errors.identifier ? 'login-identifier-error' : undefined}
            />
            {errors.identifier && <span id="login-identifier-error" className="auth-field-error">{errors.identifier}</span>}
          </div>

          <div className="auth-field">
            <div className="auth-label-row">
              <label htmlFor="login-password">{t.password}</label>
              <button type="button" className="auth-text-link" onClick={() => setShowResetModal(true)}>{t.forgot}</button>
            </div>
            <PasswordInput
              id="login-password"
              value={password}
              onChange={(event) => { setPassword(event.target.value); setErrors((previous) => ({ ...previous, password: '', form: '' })); }}
              placeholder={t.passwordPlaceholder}
            />
            {errors.password && <span className="auth-field-error">{errors.password}</span>}
          </div>

          <div className="auth-remember-row">
            <label><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> <span>{t.remember}</span></label>
          </div>
          {errors.form && <div className="auth-form-error" role="alert">{errors.form}</div>}
          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? <><LoaderCircle className="auth-spinner" size={18} />{t.loading}</> : <>{t.submit}<ArrowRight size={17} /></>}
          </button>
        </form>

        <div className="auth-demo">
          <span>Just exploring?</span>
          <button type="button" onClick={fillDemo}>{t.demo}</button>
        </div>

        {role === 'farmer' && (
          <p className="auth-register-prompt">New here? <Link to="/register">Register as a farmer <ArrowRight size={14} /></Link></p>
        )}
      </div>

      {showResetModal && (
        <div className="auth-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowResetModal(false); }}>
          <section className="auth-reset-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title">
            <button type="button" className="auth-modal-close" onClick={() => setShowResetModal(false)} aria-label="Close"><X size={18} /></button>
            <h2 id="reset-title">Password reset</h2>
            <p>Contact your manager to reset your password.</p>
            <button type="button" className="auth-submit" onClick={() => setShowResetModal(false)}>Got it</button>
          </section>
        </div>
      )}
    </AuthCard>
  );
}
