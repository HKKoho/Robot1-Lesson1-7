import React from 'react';

export type BottoMood = 'happy' | 'thinking' | 'excited' | 'teaching' | 'oops';

interface BottoProps {
  mood?: BottoMood;
  size?: number;
  className?: string;
}

/**
 * Friendly cartoon LEGO + Raspberry Pi Build HAT mascot ("Botto")
 * Crafted as a clean vector character with bold dark-ink outlines.
 */
export const BottoMascot: React.FC<BottoProps> = ({
  mood = 'happy',
  size = 128,
  className = '',
}) => {
  const antennaColor =
    mood === 'excited'
      ? '#EAB308'
      : mood === 'oops'
      ? '#DC2626'
      : mood === 'thinking'
      ? '#7C3AED'
      : '#059669';

  const screenBg = mood === 'oops' ? '#FEE2E2' : '#0F172A';
  const eyeColor = mood === 'oops' ? '#DC2626' : mood === 'excited' ? '#FDE047' : '#38BDF8';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`Botto the friendly robot (${mood})`}
    >
      {/* Antenna */}
      <line x1="80" y1="30" x2="80" y2="14" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
      <circle cx="80" cy="12" r="7" fill={antennaColor} stroke="#1E293B" strokeWidth="3.5" />
      {mood === 'excited' && (
        <>
          <line x1="65" y1="10" x2="58" y2="4" stroke="#EAB308" strokeWidth="3" strokeLinecap="round" />
          <line x1="95" y1="10" x2="102" y2="4" stroke="#EAB308" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {/* Left Arm (waving on happy/excited) */}
      <g className={mood === 'happy' || mood === 'excited' ? 'animate-wave-arm' : ''}>
        <rect x="14" y="88" width="22" height="14" rx="7" fill="#E2E8F0" stroke="#1E293B" strokeWidth="4" />
        <circle cx="14" cy="95" r="9" fill="#0284C7" stroke="#1E293B" strokeWidth="4" />
      </g>

      {/* Right Arm */}
      <rect x="124" y="88" width="22" height="14" rx="7" fill="#E2E8F0" stroke="#1E293B" strokeWidth="4" />
      <circle cx="146" cy="95" r="9" fill="#0284C7" stroke="#1E293B" strokeWidth="4" />

      {/* Head / Build HAT Green Shell */}
      <rect x="34" y="28" width="92" height="62" rx="18" fill="#10B981" stroke="#1E293B" strokeWidth="4.5" />
      {/* Top LEGO studs */}
      <rect x="52" y="22" width="16" height="8" rx="3" fill="#059669" stroke="#1E293B" strokeWidth="3.5" />
      <rect x="92" y="22" width="16" height="8" rx="3" fill="#059669" stroke="#1E293B" strokeWidth="3.5" />

      {/* Face Screen */}
      <rect x="44" y="38" width="72" height="42" rx="10" fill={screenBg} stroke="#1E293B" strokeWidth="3.5" />

      {/* Eyes based on mood */}
      {mood === 'happy' && (
        <>
          <circle cx="64" cy="55" r="6" fill={eyeColor} />
          <circle cx="96" cy="55" r="6" fill={eyeColor} />
          <path d="M68 68 Q80 76 92 68" stroke={eyeColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      )}
      {mood === 'excited' && (
        <>
          <path d="M57 57 L64 50 L71 57" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M89 57 L96 50 L103 57" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M67 66 Q80 78 93 66 Z" fill={eyeColor} />
        </>
      )}
      {mood === 'thinking' && (
        <>
          <circle cx="64" cy="56" r="5.5" fill={eyeColor} />
          <circle cx="96" cy="53" r="6.5" fill={eyeColor} />
          <line x1="70" y1="69" x2="90" y2="67" stroke={eyeColor} strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {mood === 'teaching' && (
        <>
          <rect x="57" y="51" width="14" height="10" rx="5" fill={eyeColor} />
          <rect x="89" y="51" width="14" height="10" rx="5" fill={eyeColor} />
          <line x1="71" y1="56" x2="89" y2="56" stroke="#94A3B8" strokeWidth="2.5" />
          <path d="M70 69 Q80 74 90 69" stroke={eyeColor} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </>
      )}
      {mood === 'oops' && (
        <>
          <path d="M59 51 L69 61 M69 51 L59 61" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" />
          <path d="M91 51 L101 61 M101 51 L91 61" stroke={eyeColor} strokeWidth="4" strokeLinecap="round" />
          <circle cx="80" cy="70" r="4.5" stroke={eyeColor} strokeWidth="3" fill="none" />
        </>
      )}

      {/* Body (White Build HAT + Blue Stripe) */}
      <rect x="44" y="90" width="72" height="44" rx="12" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4.5" />
      <rect x="54" y="100" width="52" height="22" rx="6" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
      {/* Mini Port Indicators A B C D */}
      <circle cx="63" cy="111" r="4" fill="#0284C7" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="74" cy="111" r="4" fill="#D97706" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="86" cy="111" r="4" fill="#059669" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="97" cy="111" r="4" fill="#DC2626" stroke="#1E293B" strokeWidth="1.5" />

      {/* Wheels */}
      <rect x="48" y="132" width="22" height="16" rx="6" fill="#334155" stroke="#1E293B" strokeWidth="4" />
      <rect x="90" y="132" width="22" height="16" rx="6" fill="#334155" stroke="#1E293B" strokeWidth="4" />
      <circle cx="59" cy="140" r="3" fill="#EAB308" />
      <circle cx="101" cy="140" r="3" fill="#EAB308" />
    </svg>
  );
};

interface SpeechBubbleProps {
  mood?: BottoMood;
  text: string;
  subtext?: string;
}

export const BottoSpeech: React.FC<SpeechBubbleProps> = ({ mood = 'happy', text, subtext }) => (
  <div className="flex items-center gap-4">
    <div className="shrink-0">
      <BottoMascot mood={mood} size={84} />
    </div>
    <div className="relative bg-white border-2 border-slate-800 rounded-2xl px-5 py-3.5 shadow-[0_3px_0_#1e293b]">
      <div
        className="hidden sm:block absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-l-2 border-b-2 border-slate-800 rotate-45"
        aria-hidden="true"
      />
      <p className="text-[15px] leading-relaxed font-medium text-slate-800">{text}</p>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </div>
  </div>
);
