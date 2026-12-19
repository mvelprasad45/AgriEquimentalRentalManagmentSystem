import { languageNames } from '../../../i18n/translations';

export default function LanguageToggle({ language, onChange, compact = false }) {
  return (
    <div className={`language-toggle${compact ? ' language-compact' : ''}`} aria-label="Choose language">
      {Object.entries(languageNames).map(([code, name]) => (
        <button key={code} className={language === code ? 'language-active' : ''} onClick={() => onChange(code)} aria-pressed={language === code}>
          {compact ? ({ en: 'EN', hi: 'हि', mr: 'मरा' }[code]) : name}
        </button>
      ))}
    </div>
  );
}
