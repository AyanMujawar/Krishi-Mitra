import React from 'react';

export default function Avatar({ state = 'idle', size = 44 }) {
  const isSpeaking = state === 'speaking';
  const isListening = state === 'listening';

  return (
    <div
      className={`avatar-wrap avatar-wrap--${state}`}
      style={{ width: size, height: size }}
    >
      {/* Speaking rings */}
      {isSpeaking && (
        <>
          <span className="avatar-ring avatar-ring--1" />
          <span className="avatar-ring avatar-ring--2" />
          <span className="avatar-ring avatar-ring--3" />
        </>
      )}

      <div className="avatar-circle">
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background */}
          <circle cx="50" cy="50" r="50" fill="#F5E6D3" />

          {/* Kurta (light green) */}
          <ellipse cx="50" cy="95" rx="35" ry="22" fill="#7CB342" />
          <ellipse cx="50" cy="98" rx="30" ry="18" fill="#8BC34A" />

          {/* Neck */}
          <rect x="42" y="62" width="16" height="12" rx="4" fill="#D4A574" />

          {/* Face */}
          <ellipse cx="50" cy="48" rx="22" ry="24" fill="#D4A574" />

          {/* Turban (white dastar) */}
          <ellipse cx="50" cy="28" rx="26" ry="18" fill="#FFFFFF" />
          <ellipse cx="50" cy="22" rx="22" ry="14" fill="#F5F5F5" />
          <path d="M28 30 Q50 38 72 30 Q70 20 50 16 Q30 20 28 30Z" fill="#FFFFFF" />
          <ellipse cx="50" cy="18" rx="18" ry="10" fill="#FAFAFA" />
          {/* Turban fold line */}
          <path d="M32 28 Q50 34 68 28" stroke="#E0E0E0" strokeWidth="1" fill="none" />

          {/* Eyes */}
          <ellipse cx="40" cy="46" rx="3.5" ry="4" fill="#5D4037" />
          <ellipse cx="60" cy="46" rx="3.5" ry="4" fill="#5D4037" />
          {/* Eye shine */}
          <circle cx="41.5" cy="44.5" r="1.2" fill="#FFF" />
          <circle cx="61.5" cy="44.5" r="1.2" fill="#FFF" />

          {/* Eyebrows */}
          <path d="M35 40 Q40 37 45 40" stroke="#5D4037" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M55 40 Q60 37 65 40" stroke="#5D4037" strokeWidth="1.5" fill="none" strokeLinecap="round" />

          {/* Nose */}
          <path d="M48 50 Q50 54 52 50" stroke="#C09060" strokeWidth="1.2" fill="none" strokeLinecap="round" />

          {/* Smile */}
          <path d="M40 56 Q50 64 60 56" stroke="#5D4037" strokeWidth="1.8" fill="none" strokeLinecap="round" />

          {/* Mustache */}
          <path d="M38 54 Q44 52 49 54" stroke="#5D4037" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M51 54 Q56 52 62 54" stroke="#5D4037" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      </div>

      {/* Status dot */}
      <span
        className={`avatar-dot ${isSpeaking || isListening ? 'avatar-dot--active' : ''}`}
      />
    </div>
  );
}
