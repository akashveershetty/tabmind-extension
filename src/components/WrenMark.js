import React from 'react';

/**
 * WrenMark - Modern vector bird logo icon with gradient fill
 */
export function WrenMark({ size = 20, id = 'a' }) {
  const gradId = `wren-grad-${id}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      {/* Body silhouette */}
      <path
        d="M4 24 C6 17 11 13 17 12 C21 11.2 24 13 24.5 16 C25 19 22 21.5 17 22.5 C12 23.5 8 25 6 26 Z"
        fill={`url(#${gradId})`}
        opacity="0.95"
      />
      {/* Tail - swept upward */}
      <path
        d="M17 12 C19 9 21 6 23 4"
        stroke="#06B6D4"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Head */}
      <circle cx="25" cy="15" r="4" fill="#6366F1" />
      {/* Eye highlight */}
      <circle cx="26.2" cy="13.8" r="1.1" fill="white" opacity="0.9" />
      {/* Beak */}
      <path d="M28.5 15 L31 14 L28.5 16.5 Z" fill="#06B6D4" />
      {/* Wing accent */}
      <path
        d="M9 19 C12 15 16 13.5 17 12"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * WrenIcon - Chrome extension icon badge container
 */
export function WrenIcon({ size = 48, id = 'b' }) {
  const r = size * 0.22;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: r,
        background: 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 2px 12px rgba(99,102,241,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      <WrenMark size={size * 0.58} id={id} />
    </div>
  );
}

/**
 * WrenWordmark - Logo mark + Text lockup
 */
export function WrenWordmark({ size = 'md', id = 'c', className = '' }) {
  const cfg = {
    sm: { mark: 16, text: 'text-sm', gap: 'gap-1.5' },
    md: { mark: 22, text: 'text-base', gap: 'gap-2' },
    lg: { mark: 32, text: 'text-xl', gap: 'gap-3' }
  }[size] || { mark: 22, text: 'text-base', gap: 'gap-2' };

  return (
    <div className={`flex items-center ${cfg.gap} ${className}`}>
      <WrenMark size={cfg.mark} id={id} />
      <span className={`font-semibold tracking-tight ${cfg.text}`}>
        Wren AI
      </span>
    </div>
  );
}

export default WrenMark;
