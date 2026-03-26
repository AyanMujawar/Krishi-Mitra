import React, { useState, useCallback, useEffect, useRef } from 'react';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import QuickPills from './components/QuickPills';
import Avatar from './components/Avatar';
import LanguageToggle from './components/LanguageToggle';
import { sendMessage, sendImageMessage } from './services/gemini';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import './App.css';

/* ===== LANG CONFIG — single source of truth ===== */
const LANG_CONFIG = {
  hi: {
    label: 'हिंदी',
    srLang: 'hi-IN',
    ttsLang: 'hi-IN',
    systemPrompt:
      'Aap Krishi Mitra hain. Hamesha sirf Hindi mein jawab dein. Expert Indian agricultural assistant. Wheat/rice/tomato/cotton/sugarcane crops, keede, khaad NPK/urea/DAP, PM Kisan Rs.6000/yr, PMFBY insurance, KCC loan 4%. Seedha 3-4 sentences mein.',
  },
  mr: {
    label: 'मराठी',
    srLang: 'mr-IN',
    ttsLang: 'mr-IN',
    systemPrompt:
      'Aapan Krishi Mitra ahaat. Fakt Marathi madhe uttara dya. Shetkaryanna sheti, kide, khate, sarkaree yojana yaabaddal madat kara. Thod aani vyavaharik 3-4 vaakyanmadhe.',
  },
  en: {
    label: 'English',
    srLang: 'en-IN',
    ttsLang: 'en-IN',
    systemPrompt:
      'You are Krishi Mitra, expert Indian agricultural assistant. Always reply in English. Cover crops (wheat/rice/tomato/cotton/sugarcane), pests, fertilizers (NPK/urea/DAP/organic), PM Kisan Rs.6000/yr, PMFBY crop insurance, Kisan Credit Card 4% loan. Concise, practical, 3-4 sentences.',
  },
};

/* ===== HOME CARDS ===== */
const HOME_CARDS = [
  {
    id: 'voice',
    icon: '🎤',
    title: 'Talk with bot',
    sub: 'Use your voice',
    className: 'hcard--voice',
  },
  {
    id: 'chat',
    icon: '💬',
    title: 'Chat with bot',
    sub: 'Type your query',
    className: 'hcard--chat',
  },
  {
    id: 'photo',
    icon: '📷',
    title: 'Upload photo',
    sub: 'Scan plant disease',
    className: 'hcard--photo',
  },
  {
    id: 'scheme',
    icon: '🌾',
    title: 'Govt Schemes',
    sub: 'PM Kisan, PMFBY',
    className: 'hcard--scheme',
  },
];

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'chat'
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [langKey, setLangKey] = useState('hi');
  const [loading, setLoading] = useState(false);
  const [avatarState, setAvatarState] = useState('idle');
  const [recentQueries, setRecentQueries] = useState([]);
  const [transcript, setTranscript] = useState('');
  const fileInputRef = useRef(null);

  const langCfg = LANG_CONFIG[langKey];

  const { speak, stop: stopSpeech, isSpeaking } = useSpeechSynthesis();

  /* ---- helpers ---- */
  const addMessage = (role, text, image) => {
    setMessages((prev) => [...prev, { role, text, image }]);
  };

  const addRecentQuery = (text, type = '💬') => {
    setRecentQueries((prev) => {
      const next = [{ text, type }, ...prev.filter((q) => q.text !== text)];
      return next.slice(0, 5);
    });
  };

  /* ---- bot response (text) ---- */
  const handleBotResponse = useCallback(
    async (newHistory, currentLangCfg) => {
      setLoading(true);
      setAvatarState('thinking');

      try {
        const lastEntry = newHistory[newHistory.length - 1];
        const userText = lastEntry.parts.find((p) => p.text)?.text ?? '';

        const reply = await sendMessage(
          newHistory.slice(0, -1),
          userText,
          currentLangCfg.systemPrompt
        );

        const updatedHistory = [
          ...newHistory,
          { role: 'model', parts: [{ text: reply }] },
        ];
        setHistory(updatedHistory);
        addMessage('model', reply);

        setAvatarState('speaking');
        speak(reply, currentLangCfg.ttsLang);
      } catch (err) {
        addMessage('model', `⚠️ Error: ${err.message}`);
        setAvatarState('idle');
      } finally {
        setLoading(false);
      }
    },
    [speak]
  );

  /* ---- bot response (image) ---- */
  const handleBotImageResponse = useCallback(
    async (newHistory, currentLangCfg) => {
      setLoading(true);
      setAvatarState('thinking');

      try {
        const lastEntry = newHistory[newHistory.length - 1];
        const inlineData = lastEntry.parts.find((p) => p.inlineData)?.inlineData;

        const reply = inlineData
          ? await sendImageMessage(
              newHistory.slice(0, -1),
              inlineData.data,
              inlineData.mimeType,
              currentLangCfg.systemPrompt
            )
          : 'Image processing failed.';

        const updatedHistory = [
          ...newHistory,
          { role: 'model', parts: [{ text: reply }] },
        ];
        setHistory(updatedHistory);
        addMessage('model', reply);

        setAvatarState('speaking');
        speak(reply, currentLangCfg.ttsLang);
      } catch (err) {
        addMessage('model', `⚠️ Error: ${err.message}`);
        setAvatarState('idle');
      } finally {
        setLoading(false);
      }
    },
    [speak]
  );

  /* ---- send text ---- */
  const handleSendText = useCallback(
    (text) => {
      stopSpeech();
      setScreen('chat');
      addMessage('user', text);
      addRecentQuery(text, '💬');

      const currentCfg = LANG_CONFIG[langKey];
      const newHistory = [
        ...history,
        { role: 'user', parts: [{ text }] },
      ];
      setHistory(newHistory);
      handleBotResponse(newHistory, currentCfg);
    },
    [history, langKey, handleBotResponse, stopSpeech]
  );

  /* ---- send image ---- */
  const handleSendImage = useCallback(
    (base64, mimeType, dataUrl) => {
      stopSpeech();
      setScreen('chat');
      const prompt =
        'Yeh plant ki photo dekho. Kya bimari hai? Kya karna chahiye? Kaunsi dawa use karein?';
      addMessage('user', prompt, dataUrl);
      addRecentQuery('📷 Photo uploaded', '📷');

      const currentCfg = LANG_CONFIG[langKey];
      const newHistory = [
        ...history,
        {
          role: 'user',
          parts: [
            { inlineData: { mimeType, data: base64 } },
            { text: prompt },
          ],
        },
      ];
      setHistory(newHistory);
      handleBotImageResponse(newHistory, currentCfg);
    },
    [history, langKey, handleBotImageResponse, stopSpeech]
  );

  /* ---- voice result ---- */
  const onVoiceResult = useCallback(
    (t) => {
      setTranscript(t);
      handleSendText(t);
    },
    [handleSendText]
  );

  const { isListening, startListening, stopListening } =
    useSpeechRecognition({ onResult: onVoiceResult });

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      stopSpeech();
      setTranscript('');
      setAvatarState('listening');
      startListening(LANG_CONFIG[langKey].srLang);
    }
  };

  /* ---- sync avatar ---- */
  useEffect(() => {
    if (isListening) setAvatarState('listening');
    else if (isSpeaking) setAvatarState('speaking');
    else if (loading) setAvatarState('thinking');
    else setAvatarState('idle');
  }, [isListening, isSpeaking, loading]);

  /* ---- card clicks ---- */
  const handleCardClick = (id) => {
    if (id === 'voice') {
      handleMicClick();
      setScreen('chat');
    } else if (id === 'chat') {
      setScreen('chat');
    } else if (id === 'photo') {
      fileInputRef.current?.click();
    } else if (id === 'scheme') {
      handleSendText('PM Kisan, PMFBY aur KCC yojana ke baare mein batayein');
    }
  };

  const handleFileFromHome = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64 = dataUrl.split(',')[1];
      handleSendImage(base64, file.type, dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleNewChat = () => {
    setMessages([]);
    setHistory([]);
    setScreen('home');
    setAvatarState('idle');
    stopSpeech();
  };

  /* ============================
     RENDER — HOME SCREEN
     ============================ */
  if (screen === 'home') {
    return (
      <div className="app">
        {/* Hidden file input for photo card */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileFromHome}
        />

        <header className="topbar">
          <Avatar state={avatarState} size={44} />
          <div className="topbar__spacer" />
          <LanguageToggle
            current={langKey}
            onChange={setLangKey}
            langConfig={LANG_CONFIG}
          />
        </header>

        <main className="home">
          <h1 className="home__heading">
            How can I help<br />you today?
          </h1>

          <div className="hgrid">
            {HOME_CARDS.map((c) => (
              <button
                key={c.id}
                className={`hcard ${c.className}`}
                onClick={() => handleCardClick(c.id)}
              >
                <span className="hcard__icon">{c.icon}</span>
                <span className="hcard__title">{c.title}</span>
                <span className="hcard__sub">{c.sub}</span>
              </button>
            ))}
          </div>

          {recentQueries.length > 0 && (
            <section className="recents">
              <h3 className="recents__label">Recent queries</h3>
              {recentQueries.map((q, i) => (
                <button
                  key={i}
                  className="recents__item"
                  onClick={() => handleSendText(q.text)}
                >
                  <span className="recents__icon">{q.type}</span>
                  <span className="recents__text">{q.text}</span>
                </button>
              ))}
            </section>
          )}

          <button className="newchat-btn" onClick={() => setScreen('chat')}>
            Start new chat →
          </button>
        </main>
      </div>
    );
  }

  /* ============================
     RENDER — CHAT SCREEN
     ============================ */
  return (
    <div className="app">
      <header className="topbar topbar--chat">
        <button className="topbar__back" onClick={handleNewChat}>
          ←
        </button>
        <Avatar state={avatarState} size={40} />
        <div className="topbar__info">
          <span className="topbar__name">Krishi Mitra</span>
          <span className="topbar__status">
            {avatarState === 'thinking'
              ? 'Typing...'
              : avatarState === 'speaking'
              ? 'Speaking...'
              : avatarState === 'listening'
              ? 'Listening...'
              : 'Online'}
          </span>
        </div>
        <div className="topbar__spacer" />
        <LanguageToggle
          current={langKey}
          onChange={setLangKey}
          langConfig={LANG_CONFIG}
        />
      </header>

      <main className="chatarea">
        <ChatWindow messages={messages} />
      </main>

      <footer className="chatfoot">
        <QuickPills onSelect={handleSendText} disabled={loading} />
        <InputBar
          onSendText={handleSendText}
          onSendImage={handleSendImage}
          isListening={isListening}
          onMicClick={handleMicClick}
          disabled={loading}
          transcript={transcript}
          langKey={langKey}
        />
      </footer>
    </div>
  );
}
