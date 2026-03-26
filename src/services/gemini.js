const API_KEY = import.meta.env.VITE_GEMINI_KEY;
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

const DEFAULT_SYSTEM_PROMPT = `You are Krishi Mitra, an expert Indian agricultural assistant. Answer in Hindi. Give practical advice on crops, pests, fertilizers, irrigation, and government schemes like PM Kisan (Rs.6000/yr), PMFBY crop insurance, Kisan Credit Card (4% loan). Be concise, max 4 sentences.`;

export async function sendMessage(history, userText, systemPrompt) {
  const contents = [
    ...history,
    {
      role: 'user',
      parts: [{ text: userText }],
    },
  ];

  const body = {
    system_instruction: {
      parts: [{ text: systemPrompt || DEFAULT_SYSTEM_PROMPT }],
    },
    contents,
  };

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error: ${res.status} — ${err}`);
  }

  const data = await res.json();
  const modelText =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'कोई जवाब नहीं मिला।';
  return modelText;
}

export async function sendImageMessage(history, base64Data, mimeType, systemPrompt) {
  const imagePrompt =
    'Yeh plant ki photo dekho. Kya bimari hai? Kya karna chahiye? Kaunsi dawa use karein?';

  const contents = [
    ...history,
    {
      role: 'user',
      parts: [
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
        { text: imagePrompt },
      ],
    },
  ];

  const body = {
    system_instruction: {
      parts: [{ text: systemPrompt || DEFAULT_SYSTEM_PROMPT }],
    },
    contents,
  };

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error: ${res.status} — ${err}`);
  }

  const data = await res.json();
  const modelText =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'कोई जवाब नहीं मिला।';
  return modelText;
}
