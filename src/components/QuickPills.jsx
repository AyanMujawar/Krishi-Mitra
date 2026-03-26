import React from 'react';

const PILLS = [
  { label: '🌿 Fasal ki bimari', text: 'Mere fasal mein bimari hai, kya karun?' },
  { label: '🐛 Keede ka ilaj', text: 'Fasal mein keede lag rahe hain, ilaj batayein' },
  { label: '🧪 Khaad ki jaankari', text: 'Kaunsi khaad kab aur kitni daalni chahiye?' },
  { label: '💰 PM Kisan yojana', text: 'PM Kisan yojana ke baare mein batayein' },
  { label: '🌾 Gehun ki fasal', text: 'Gehun ki fasal ke liye best practices batayein' },
  { label: '💧 Sinchai tips', text: 'Sinchai kaise karein jisse paani bache?' },
];

export default function QuickPills({ onSelect, disabled }) {
  return (
    <div className="pills">
      {PILLS.map((pill) => (
        <button
          key={pill.text}
          className="pills__btn"
          onClick={() => onSelect(pill.text)}
          disabled={disabled}
        >
          {pill.label}
        </button>
      ))}
    </div>
  );
}
