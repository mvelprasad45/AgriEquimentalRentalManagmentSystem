import { useState } from 'react';
import { ArrowLeft, ArrowRight, LoaderCircle, Tractor } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthCard from './components/AuthCard';
import PasswordInput from './components/PasswordInput';
import './Register.css';

const phonePattern = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/;

export default function Register() {
  const { isAuthenticated, loading: authLoading, register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: '',
    phone: '',
    village: '',
    landArea: '',
    crop: '',
    language: 'en',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (authLoading) return <div className="auth-loading" role="status">Loading session…</div>;
  if (isAuthenticated) return <Navigate to="/farmer" replace />;

  const update = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '', form: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = 'Enter your full name.';
    if (!values.phone.trim()) nextErrors.phone = 'Enter your phone number.';
    else if (!phonePattern.test(values.phone.trim())) nextErrors.phone = 'Enter a valid 10-digit Indian phone number.';
    if (!values.village.trim()) nextErrors.village = 'Enter your village.';
    if (!values.landArea || !Number.isFinite(Number(values.landArea)) || Number(values.landArea) <= 0) {
      nextErrors.landArea = 'Enter a land area greater than 0 acres.';
    }
    if (!values.crop.trim()) nextErrors.crop = 'Enter your crop type.';
    if (!['en', 'hi', 'mr'].includes(values.language)) nextErrors.language = 'Choose a preferred language.';
    if (!values.password) nextErrors.password = 'Create a password.';
    else if (values.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    if (!values.confirmPassword) nextErrors.confirmPassword = 'Confirm your password.';
    else if (values.confirmPassword !== values.password) nextErrors.confirmPassword = 'Passwords do not match.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        phone: values.phone.trim(),
        village: values.village.trim(),
        landArea: Number(values.landArea),
        crop: values.crop.trim(),
        language: values.language,
        password: values.password,
      });
      navigate('/farmer', { replace: true });
    } catch (error) {
      setErrors({ form: error.message || 'Unable to create your account. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard topRight={<Link to="/login" className="auth-register-signin">Sign in</Link>}>
      <div className="auth-register-content">
        <div className="auth-mobile-brand"><Tractor size={21} /> AgriRent</div>
        <div className="auth-heading">
          <span className="auth-eyebrow">FARMER ACCOUNT</span>
          <h1>Create your account</h1>
          <p>Tell us a little about your farm to get started.</p>
        </div>

        <form className="auth-form auth-register-form" onSubmit={submit} noValidate>
          <div className="auth-field">
            <label htmlFor="register-name">Full name</label>
            <input id="register-name" value={values.name} onChange={(event) => update('name', event.target.value)} placeholder="e.g. Ravi Patil" autoComplete="name" aria-invalid={Boolean(errors.name)} />
            {errors.name && <span className="auth-field-error">{errors.name}</span>}
          </div>
          <div className="auth-field">
            <label htmlFor="register-phone">Phone number</label>
            <input id="register-phone" type="tel" inputMode="tel" value={values.phone} onChange={(event) => update('phone', event.target.value)} placeholder="10-digit mobile number" autoComplete="tel" aria-invalid={Boolean(errors.phone)} />
            {errors.phone && <span className="auth-field-error">{errors.phone}</span>}
          </div>
          <div className="auth-field">
            <label htmlFor="register-village">Village</label>
            <input id="register-village" value={values.village} onChange={(event) => update('village', event.target.value)} placeholder="Your village" autoComplete="address-level2" aria-invalid={Boolean(errors.village)} />
            {errors.village && <span className="auth-field-error">{errors.village}</span>}
          </div>
          <div className="auth-field">
            <label htmlFor="register-area">Land area (acres)</label>
            <input id="register-area" type="number" min="0.01" step="any" value={values.landArea} onChange={(event) => update('landArea', event.target.value)} placeholder="e.g. 3.5" aria-invalid={Boolean(errors.landArea)} />
            {errors.landArea && <span className="auth-field-error">{errors.landArea}</span>}
          </div>
          <div className="auth-field">
            <label htmlFor="register-crop">Crop type</label>
            <input id="register-crop" value={values.crop} onChange={(event) => update('crop', event.target.value)} placeholder="e.g. Sugarcane" aria-invalid={Boolean(errors.crop)} />
            {errors.crop && <span className="auth-field-error">{errors.crop}</span>}
          </div>
          <div className="auth-field">
            <label htmlFor="register-language">Preferred language</label>
            <select id="register-language" value={values.language} onChange={(event) => update('language', event.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi (हिंदी)</option>
              <option value="mr">Marathi (मराठी)</option>
            </select>
            {errors.language && <span className="auth-field-error">{errors.language}</span>}
          </div>
          <div className="auth-field">
            <label htmlFor="register-password">Password</label>
            <PasswordInput id="register-password" value={values.password} onChange={(event) => update('password', event.target.value)} placeholder="At least 6 characters" autoComplete="new-password" />
            {errors.password && <span className="auth-field-error">{errors.password}</span>}
          </div>
          <div className="auth-field">
            <label htmlFor="register-confirm">Confirm password</label>
            <PasswordInput id="register-confirm" value={values.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} placeholder="Re-enter your password" autoComplete="new-password" />
            {errors.confirmPassword && <span className="auth-field-error">{errors.confirmPassword}</span>}
          </div>

          {errors.form && <div className="auth-form-error auth-register-form-error" role="alert">{errors.form}</div>}
          <button type="submit" className="auth-submit auth-register-submit" disabled={submitting}>
            {submitting ? <><LoaderCircle className="auth-spinner" size={18} />Creating account…</> : <>Create farmer account <ArrowRight size={17} /></>}
          </button>
        </form>

        <p className="auth-register-prompt"><Link to="/login"><ArrowLeft size={14} /> Back to sign in</Link></p>
      </div>
    </AuthCard>
  );
}
