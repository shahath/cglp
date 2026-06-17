import React from 'react';

interface CompanyLogoProps {
  className?: string;
  variant?: 'full' | 'emblem' | 'text-only' | 'stamp';
  isDarkBackground?: boolean; // true for dark sidebar/loading, false for light prints
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function CompanyLogo({
  className = '',
  variant = 'full',
  isDarkBackground = true,
  size = 'md'
}: CompanyLogoProps) {
  
  // Custom sizing presets for the emblem
  const emblemSizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  // Reverse bottom text to make it read left-to-right upright along the clockwise bottom arc
  const getBottomText = () => {
    return 'PLANTATION (PVT) LTD.';
  };

  // Brand colors matching the original provided logo exactly
  const logoGreenForest = '#0d4e2a';
  const logoGreenVibrant = '#4fa135';
  const logoGlobeBlue = '#2359a1';
  
  const primaryTextColor = isDarkBackground ? 'text-zinc-50' : 'text-[#0d4e2a]';
  const secondaryTextColor = isDarkBackground ? 'text-zinc-50' : 'text-[#0d4e2a]'; 
  const accentTextColor = isDarkBackground ? 'text-zinc-400' : 'text-zinc-600';
  const dividerColor = isDarkBackground ? 'border-zinc-500/50' : 'border-zinc-800';
  
  // The authentic SVG emblem matching the globe, leaf socket and sprout
  const renderEmblem = (customSize?: string) => (
    <svg
      viewBox="0 0 140 100"
      className={`${customSize || emblemSizes[size]} shrink-0 select-none overflow-visible`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Gradients */}
        <radialGradient id="globe-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4fa135" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="globe-bg" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#4b8ddb" />
          <stop offset="100%" stopColor="#1a4682" />
        </radialGradient>
        <linearGradient id="continent-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6dc046" />
          <stop offset="100%" stopColor="#2e8529" />
        </linearGradient>
        <linearGradient id="cradle-leaf" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#5bae3a" />
          <stop offset="100%" stopColor="#89d04b" />
        </linearGradient>
        <linearGradient id="plug-cord" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1b6e27" />
          <stop offset="100%" stopColor="#0d4e2a" />
        </linearGradient>
        <linearGradient id="right-sprout" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2e8529" />
          <stop offset="100%" stopColor="#6dc046" />
        </linearGradient>
        <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="1" dy="2" stdDeviation="3" floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Gentle glow around globe */}
      <circle cx="50" cy="55" r="45" fill="url(#globe-glow)" />

      {/* Globe Sphere with drop shadow */}
      <circle cx="50" cy="55" r="34" fill="url(#globe-bg)" filter="url(#shadow)" />
      
      {/* Globe Longitude and Latitude grid lines */}
      <path d="M 16 55 A 34 34 0 0 0 84 55" stroke="#93c5fd" strokeWidth="0.8" strokeOpacity="0.5" />
      <path d="M 50 21 A 34 34 0 0 0 50 89" stroke="#93c5fd" strokeWidth="0.8" strokeOpacity="0.5" />
      <ellipse cx="50" cy="55" rx="34" ry="15" stroke="#93c5fd" strokeWidth="0.8" strokeOpacity="0.5" fill="none" />
      <ellipse cx="50" cy="55" rx="15" ry="34" stroke="#93c5fd" strokeWidth="0.8" strokeOpacity="0.5" fill="none" />

      {/* Green Continental Map (Stylized Asia/World) */}
      <path 
        d="M 22 45 C 28 35, 45 28, 58 35 C 68 40, 78 50, 72 65 C 65 75, 45 80, 28 70 C 22 65, 18 55, 22 45 Z" 
        fill="url(#continent-grad)" 
        opacity="0.9" 
      />
      
      {/* Cradle Leaf wrapping around bottom-left of globe */}
      <path
        d="M 16 75 C 10 95, 38 102, 58 85 C 68 76, 52 75, 48 83 C 38 95, 24 88, 20 78 Z"
        fill="url(#cradle-leaf)"
        stroke="#ffffff"
        strokeWidth="1.5"
      />
      {/* Leaf Vein line */}
      <path
        d="M 18 78 Q 30 92, 50 85"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeOpacity="0.6"
        fill="none"
      />

      {/* Cord sprouting from the wrap leaf */ }
      <path
        d="M 58 85 Q 70 90, 85 80"
        stroke="url(#plug-cord)"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      
      {/* Male Plug End on Left Cord */}
      <g transform="translate(80, 82) rotate(-35)">
        {/* Plug body */}
        <rect x="-8" y="-6" width="14" height="12" rx="3" fill="url(#plug-cord)" />
        <rect x="6" y="-4" width="4" height="8" rx="1" fill="#0d4e2a" />
        {/* Silver Prongs */}
        <line x1="10" y1="-2" x2="16" y2="-2" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="10" y1="2" x2="16" y2="2" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
        {/* Electric lines / rays between plug and socket */}
        <path d="M 20 -3 Q 23 0, 20 3" stroke="#facc15" strokeWidth="1" fill="none" />
        <path d="M 23 -4 Q 27 0, 23 4" stroke="#facc15" strokeWidth="1" fill="none" />
      </g>

      {/* Female Socket & Sprouting Leaf on Right Side */}
      <g transform="translate(108, 62) rotate(-35)">
        {/* Socket body */}
        <rect x="0" y="-7" width="10" height="14" rx="2" fill="url(#plug-cord)" />
        {/* Socket holes */}
        <circle cx="3" cy="-3" r="1.5" fill="#020617" />
        <circle cx="3" cy="3" r="1.5" fill="#020617" />
      </g>
      
      {/* Upward Vine/Cord from Socket */}
      <path
        d="M 104 56 C 114 45, 122 30, 118 10"
        stroke="url(#plug-cord)"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      
      {/* Vibrant Sprouting Leaves */}
      {/* Large Right Leaf */}
      <path
        d="M 115 25 C 138 25, 142 0, 118 10 C 112 12, 110 20, 115 25 Z"
        fill="url(#cradle-leaf)"
        stroke="#ffffff"
        strokeWidth="0.8"
      />
      {/* Large Left Leaf */}
      <path
        d="M 116 28 C 95 24, 95 -2, 116 8 C 122 10, 120 22, 116 28 Z"
        fill="url(#right-sprout)"
        stroke="#ffffff"
        strokeWidth="0.8"
      />
      {/* Veins */}
      <path d="M 118 10 Q 128 14, 132 5" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.7" fill="none" />
      <path d="M 116 8 Q 105 10, 102 2" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.7" fill="none" />

    </svg>
  );

  if (variant === 'emblem') {
    return renderEmblem(className);
  }

  if (variant === 'stamp') {
    // Elegant stamp for invoice or certificate backing
    return (
      <div className={`inline-flex flex-col items-center justify-center p-3 border border-dashed rounded-full text-center ${isDarkBackground ? 'border-emerald-800 bg-zinc-950/80 text-emerald-400' : 'border-red-600/50 bg-red-50/20 text-red-600'} select-none`}>
        {renderEmblem('w-14 h-14')}
        <span className="text-[8px] font-mono font-bold uppercase tracking-widest mt-1">APPROVED CORPORATE</span>
      </div>
    );
  }

  // Text layout on the right of the divider line (matching "CEYLON GREEN LIFE PLANTATION")
  const renderTextSide = () => {
    const isSm = size === 'sm';
    return (
      <div className="flex flex-col justify-center leading-tight tracking-normal text-left">
        <span 
          className={`font-sans font-bold ${isSm ? 'text-xs leading-none' : 'text-lg md:text-2xl'} ${primaryTextColor}`}
          style={{ letterSpacing: '0.01em', marginBottom: '-0.1em' }}
        >
          Ceylon
        </span>
        <span 
          className={`font-sans font-bold ${isSm ? 'text-xs leading-none' : 'text-lg md:text-2xl'} ${secondaryTextColor}`}
          style={{ letterSpacing: '0.01em', marginBottom: isSm ? '0.1em' : '0.2em' }}
        >
          Green Life
        </span>
        <span 
          className={`font-sans font-medium uppercase ${isSm ? 'text-[6px]' : 'text-[10px] md:text-xs'} ${accentTextColor}`}
          style={{ letterSpacing: '0.02em' }}
        >
          Plantation (PVT) LTD.
        </span>
      </div>
    );
  };

  if (variant === 'text-only') {
    return renderTextSide();
  }

  // Adjust emblem bounding box proportions for this new rectangular logo layout
  const newEmblemSizes = {
    sm: 'w-10 h-8',
    md: 'w-14 h-12',
    lg: 'w-24 h-20',
    xl: 'w-32 h-24'
  };

  const dividerHeights = {
    sm: 'min-h-[2rem]',
    md: 'min-h-[2.5rem]',
    lg: 'min-h-[4rem]',
    xl: 'min-h-[5.5rem]'
  };

  return (
    <div className={`inline-flex items-center gap-2 md:gap-4 ${className}`} id="company-logo-root">
      {renderEmblem(newEmblemSizes[size])}
      <div className={`border-l ${isDarkBackground ? 'border-zinc-500/50 block opacity-50' : 'border-zinc-800'} self-center items-center h-auto ${dividerHeights[size]}`} />
      {renderTextSide()}
    </div>
  );
}
