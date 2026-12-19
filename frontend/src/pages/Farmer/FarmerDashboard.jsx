import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import { getProfile, updateProfile } from '../../services/farmerApi';
import { translations } from '../../i18n/translations';
import './FarmerDashboard.css';

export default function FarmerDashboard() {
  const [language, setLanguage] = useState('en');
  const [profile, setProfile] = useState({ name: 'Ravi Patil', language: 'en' });
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const routeTitle = location.pathname.split('/')[2] || 'overview';
  const t = (key) => translations[language]?.[key] || translations.en[key] || key;

  useEffect(() => {
    getProfile().then((profileData) => {
      setProfile(profileData);
      setLanguage(profileData.language || 'en');
    });
  }, []);

  const changeLanguage = async (value) => {
    setLanguage(value);
    const updatedProfile = await updateProfile({ language: value });
    setProfile(updatedProfile);
  };

  return (
    <main className="app-backdrop">
      <div className="dashboard-window">
        <Sidebar t={t} mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
        <section className="dashboard-main">
          <Topbar language={language} setLanguage={changeLanguage} t={t} title={routeTitle} farmerName={profile.name} onMenu={() => setMobileOpen(true)} />
          <div className="content-area">
            <Outlet context={{ language, setLanguage: changeLanguage, setProfile, t }} />
          </div>
        </section>
      </div>
    </main>
  );
}