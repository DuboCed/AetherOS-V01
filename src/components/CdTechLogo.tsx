import React from 'react';

interface CdTechLogoProps {
  className?: string;
}

/**
 * Custom futuristic hexagonal monogram logo for CD-Tech.
 */
export const CdTechLogo: React.FC<CdTechLogoProps> = ({ className = 'w-7 h-7' }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Logo CD-Tech"
    >
      <defs>
        <linearGradient id="cdTechGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00f0ff" />
          <stop offset="52%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#ff2a6d" />
        </linearGradient>
        <linearGradient id="cdTechBg" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#07182e" />
          <stop offset="100%" stopColor="#1b0a2c" />
        </linearGradient>
      </defs>

      {/* Angular Tech Hexagon Frame */}
      <polygon
        points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5"
        fill="url(#cdTechBg)"
        stroke="url(#cdTechGrad)"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Subtle circuit trace nodes */}
      <circle cx="32" cy="11" r="2.2" fill="#00f0ff" />
      <circle cx="32" cy="53" r="2.2" fill="#ff2a6d" />

      {/* Geometric 'C' */}
      <path
        d="M28.5 23.5H20.5C17.46 23.5 15 25.96 15 29V35C15 38.04 17.46 40.5 20.5 40.5H28.5"
        stroke="#00f0ff"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Geometric 'D' */}
      <path
        d="M35.5 23.5H42C46.14 23.5 49.5 26.86 49.5 31V33C49.5 37.14 46.14 40.5 42 40.5H35.5V23.5Z"
        stroke="url(#cdTechGrad)"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Inner micro core spark */}
      <rect x="29.5" y="30.2" width="4" height="3.6" rx="1" fill="#fcee0a" />
    </svg>
  );
};
