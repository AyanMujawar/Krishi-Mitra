import React, { useState, useRef } from 'react';

const LISTENING_TEXT = {
  hi: 'बोल रहे हैं...',
  mr: 'ऐकत आहे...',
  en: 'Listening...',
};

export default function InputBar({
  onSendText,
  onSendImage,
  isListening,
  onMicClick,
  disabled,
  transcript,
  langKey,
}) {
  const [text, setText] = useState('');
  const fileRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSendText(trimmed);
    setText('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64 = dataUrl.split(',')[1];
      onSendImage(base64, file.type, dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const placeholders = {
    hi: 'अपना सवाल लिखें...',
    mr: 'तुमचा प्रश्न लिहा...',
    en: 'Type your question...',
  };

  return (
    <>
      {/* Voice overlay */}
      {isListening && (
        <div className="voice-overlay">
          <div className="voice-overlay__content">
            <p className="voice-overlay__label">
              {LISTENING_TEXT[langKey] || LISTENING_TEXT.hi}
            </p>

            <div className="voice-overlay__wave">
              <span className="wave-bar wave-bar--1" />
              <span className="wave-bar wave-bar--2" />
              <span className="wave-bar wave-bar--3" />
              <span className="wave-bar wave-bar--4" />
              <span className="wave-bar wave-bar--5" />
            </div>

            {transcript && (
              <p className="voice-overlay__transcript">{transcript}</p>
            )}

            <div className="voice-overlay__actions">
              <button
                className="voice-overlay__mic voice-overlay__mic--active"
                onClick={onMicClick}
              >
                🎙️
              </button>
            </div>

            <button
              className="voice-overlay__cancel"
              onClick={onMicClick}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Input bar */}
      <form className="ibar" onSubmit={handleSubmit}>
        <button
          type="button"
          className="ibar__icon-btn"
          onClick={() => fileRef.current?.click()}
          disabled={disabled}
          title="Upload photo"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <input
          className="ibar__text"
          type="text"
          placeholder={placeholders[langKey] || placeholders.hi}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
        />

        {text.trim() ? (
          <button
            type="submit"
            className="ibar__send"
            disabled={disabled}
            title="Send"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </button>
        ) : (
          <button
            type="button"
            className={`ibar__mic ${isListening ? 'ibar__mic--rec' : ''}`}
            onClick={onMicClick}
            disabled={disabled}
            title={isListening ? 'Stop' : 'Speak'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill={isListening ? '#fff' : '#555'} stroke="none">
              <rect x="9" y="2" width="6" height="12" rx="3"/>
              <path d="M5 10a7 7 0 0 0 14 0" fill="none" stroke={isListening ? '#fff' : '#555'} strokeWidth="2" strokeLinecap="round"/>
              <line x1="12" y1="17" x2="12" y2="21" stroke={isListening ? '#fff' : '#555'} strokeWidth="2" strokeLinecap="round"/>
              <line x1="8" y1="21" x2="16" y2="21" stroke={isListening ? '#fff' : '#555'} strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        )}
      </form>
    </>
  );
}
