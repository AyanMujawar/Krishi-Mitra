import React from 'react';

export default function ChatBubble({ role, text, image }) {
  const isUser = role === 'user';

  return (
    <div className={`msg ${isUser ? 'msg--user' : 'msg--bot'}`}>
      {image && (
        <div className="msg__img">
          <img src={image} alt="Uploaded" />
        </div>
      )}
      <p className="msg__text">{text}</p>
    </div>
  );
}
