import React from 'react';

export default function LanguageToggle({ current, onChange, langConfig }) {
  const langs = Object.keys(langConfig);

  return (
    <div className="lang-seg">
      {langs.map((key) => (
        <button
          key={key}
          className={`lang-seg__btn ${current === key ? 'lang-seg__btn--active' : ''}`}
          onClick={() => onChange(key)}
        >
          {langConfig[key].label}
        </button>
      ))}
    </div>
  );
}
