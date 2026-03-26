import React, { useEffect, useRef } from 'react';
import ChatBubble from './ChatBubble';

export default function ChatWindow({ messages }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="chat-window">
      {messages.length === 0 && (
        <div className="chat-window__empty">
          <p>🌾 नमस्ते! मैं <strong>कृषि मित्र</strong> हूँ।</p>
          <p>अपना सवाल पूछें या नीचे के बटन दबाएं।</p>
        </div>
      )}
      {messages.map((msg, i) => (
        <ChatBubble key={i} role={msg.role} text={msg.text} image={msg.image} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
