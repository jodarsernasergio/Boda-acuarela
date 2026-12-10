import { useState } from 'react';
import { WEDDING_CONFIG } from '../config/weddingConfig';

export function BotanicalWreathCrest({ className = '' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <BotanicalSprig className={className} />;
  }

  return (
    <img
      src={WEDDING_CONFIG.images.botanicalWreath}
      alt="Guirnalda botánica en acuarela"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`mix-blend-multiply select-none pointer-events-none object-contain ${className}`}
    />
  );
}

export default function BotanicalSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 36"
      fill="none"
      aria-hidden="true"
      className={`text-[#1F4E3D] ${className}`}
    >
      <path
        d="M8 22C34 21 56 17 112 10"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <ellipse cx="28" cy="15" rx="8" ry="3.2" transform="rotate(-24 28 15)" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.9" />
      <ellipse cx="44" cy="24" rx="8" ry="3.2" transform="rotate(18 44 24)" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.9" />
      <ellipse cx="60" cy="12" rx="8.5" ry="3.4" transform="rotate(-22 60 12)" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.9" />
      <ellipse cx="76" cy="20" rx="8" ry="3.1" transform="rotate(15 76 20)" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.9" />
      <ellipse cx="93" cy="9" rx="7.5" ry="2.9" transform="rotate(-18 93 9)" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.9" />
      <ellipse cx="106" cy="14" rx="6" ry="2.5" transform="rotate(14 106 14)" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeOpacity="0.55" strokeWidth="0.9" />
    </svg>
  );
}
