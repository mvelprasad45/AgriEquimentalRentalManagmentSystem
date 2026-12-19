import { useEffect, useState } from 'react';
import { Check, UserRound } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { getProfile, updateProfile } from '../../../services/farmerApi';
import { languageNames } from '../../../i18n/translations';

export default function Profile() {
  const { t, setLanguage, setProfile } = useOutletContext();
  const [form, setForm] = useState({ name: '', phone: '', village: '', language: 'en' });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { getProfile().then(setForm); }, []);
  const update = (key) => (event) => { setForm({ ...form, [key]: event.target.value }); setSaved(false); };
  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.village.trim()) { setError('Please complete all required fields.'); return; }
    const savedProfile = await updateProfile(form);
    setProfile(savedProfile);
    setLanguage(savedProfile.language);
    setError('');
    setSaved(true);
  };
  return (
    <>
      <div className="page-heading"><div><h2>{t('profileTitle')}</h2><p>{t('profileSubtitle')}</p></div></div>
      <section className="panel form-panel">
        <div className="profile-summary"><div className="profile-large-avatar"><UserRound size={25} /></div><div><h3>{form.name || 'Ravi Patil'}</h3><p>{form.village || 'Shirur'}, Maharashtra · Farmer ID {form.id}</p></div></div>
        <form className="form-grid" onSubmit={submit}>
          <div className="field"><label htmlFor="farmer-name">{t('name')}</label><input id="farmer-name" className="input" value={form.name} onChange={update('name')} required /></div>
          <div className="field"><label htmlFor="farmer-phone">{t('phone')}</label><input id="farmer-phone" className="input" type="tel" value={form.phone} onChange={update('phone')} required /></div>
          <div className="field"><label htmlFor="farmer-village">{t('village')}</label><input id="farmer-village" className="input" value={form.village} onChange={update('village')} required /></div>
          <div className="field"><label htmlFor="farmer-language">{t('language')}</label><select id="farmer-language" className="select" value={form.language} onChange={update('language')}>{Object.entries(languageNames).map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select></div>
          {error && <span className="error-text form-full">{error}</span>}
          {saved && <div className="success-notice form-full"><Check size={16} />{t('saved')}</div>}
          <div className="form-actions form-full"><button className="button" type="submit">{t('save')}</button></div>
        </form>
      </section>
    </>
  );
}
