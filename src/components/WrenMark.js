import React from 'react';

/**
 * WrenMark - Official Master Gradient Vector Logo (Bold, Prominent & Borderless)
 * Color Stops: #45CFFF (Head) -> #3A8EFF (Body) -> #7128FF (Tail)
 */
export function WrenMark({ size = 36, id = 'a', className = '' }) {
  const gradId = `wren-master-grad-${id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ filter: 'drop-shadow(0 0 6px rgba(69,207,255,0.35))' }}
    >
      <defs>
        <linearGradient id={gradId} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#45CFFF" />   {/* Head: #45CFFF */}
          <stop offset="50%" stopColor="#3A8EFF" />  {/* Body: #3A8EFF */}
          <stop offset="100%" stopColor="#7128FF" /> {/* Tail: #7128FF */}
        </linearGradient>
      </defs>

      {/* Upper Upright Tail Feathers */}
      <path
        d="M 40 42 C 32 34, 26 26, 23 23 C 21 21, 23 19, 25 21 C 30 26, 36 34, 42 43"
        stroke={`url(#${gradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Lower Tail Feathers */}
      <path
        d="M 38 48 C 30 55, 25 61, 23 63 C 21 65, 23 66, 25 65 C 31 61, 37 54, 42 49"
        stroke={`url(#${gradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Main Body Outline: Crown, Beak, Throat, Breast, Belly */}
      <path
        d="M 42 43 
           C 48 33, 56 24, 65 24 
           C 71 24, 75 26, 77 28 
           L 85 28 
           L 78 32 
           L 83 32 
           L 76 34 
           C 74 42, 70 51, 61 56 
           C 55 59, 49 59, 44 55"
        stroke={`url(#${gradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Wing Outer Loop */}
      <path
        d="M 54 34 C 44 34, 38 40, 36 48 C 42 54, 52 52, 60 44 C 62 39, 58 35, 54 34 Z"
        stroke={`url(#${gradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Inner Wing Feather Strokes */}
      <path
        d="M 38 46 C 44 42, 50 40, 56 40"
        stroke={`url(#${gradId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M 35 49 C 41 45, 47 43, 52 44"
        stroke={`url(#${gradId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M 33 52 C 38 49, 44 47, 48 48"
        stroke={`url(#${gradId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Eye Dot & Eye Brow Contour */}
      <circle cx="65" cy="29" r="2.8" fill={`url(#${gradId})`} />
      <path
        d="M 59 29 C 61 25, 67 25, 71 28 C 68 34, 64 42, 58 48"
        stroke={`url(#${gradId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Angled Legs & Feet */}
      <path
        d="M 48 56 L 44 63 M 39 63 L 48 63"
        stroke={`url(#${gradId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 56 55 L 52 63 M 47 63 L 56 63"
        stroke={`url(#${gradId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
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
        boxShadow: '0 2px 12px rgba(113,40,255,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      <WrenMark size={size * 0.7} id={id} />
    </div>
  );
}

/**
 * WrenWordmark - Logo mark + Text lockup
 */
export function WrenWordmark({ size = 'md', id = 'c', className = '' }) {
  const cfg = {
    sm: { mark: 24, text: 'text-sm', gap: 'gap-1.5' },
    md: { mark: 32, text: 'text-base', gap: 'gap-2' },
    lg: { mark: 40, text: 'text-xl', gap: 'gap-3' }
  }[size] || { mark: 32, text: 'text-base', gap: 'gap-2' };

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
