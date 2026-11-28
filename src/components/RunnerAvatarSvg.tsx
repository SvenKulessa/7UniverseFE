import React from 'react';
import { AnimalClass, AvatarConfig } from '../types/agentRace';

interface RunnerAvatarSvgProps {
  animalClass: AnimalClass;
  avatar: AvatarConfig;
  size?: number;
  className?: string;
}

function renderAnimalMotif(animal: AnimalClass, stroke: string, accent: string) {
  switch (animal) {
    case 'fox':
      return (
        <g stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polygon points="32,14 20,26 24,48 32,53 40,48 44,26" fill={accent} fillOpacity="0.16" />
          <polyline points="20,26 16,14 27,20" />
          <polyline points="44,26 48,14 37,20" />
          <circle cx="27" cy="34" r="1.5" fill={accent} stroke="none" />
          <circle cx="37" cy="34" r="1.5" fill={accent} stroke="none" />
          <polygon points="30,43 34,43 32,46" fill={accent} stroke="none" />
        </g>
      );
    case 'owl':
      return (
        <g stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="32" cy="33" r="16" fill={accent} fillOpacity="0.14" />
          <circle cx="26" cy="31" r="5" />
          <circle cx="38" cy="31" r="5" />
          <circle cx="26" cy="31" r="1.6" fill={accent} stroke="none" />
          <circle cx="38" cy="31" r="1.6" fill={accent} stroke="none" />
          <polygon points="32,36 29,40 35,40" fill={accent} stroke="none" />
          <polyline points="18,22 24,18" />
          <polyline points="46,22 40,18" />
        </g>
      );
    case 'wolf':
      return (
        <g stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polygon points="32,12 18,26 21,46 32,53 43,46 46,26" fill={accent} fillOpacity="0.14" />
          <polyline points="18,26 17,12 27,19" />
          <polyline points="46,26 47,12 37,19" />
          <polyline points="24,33 28,35" />
          <polyline points="40,33 36,35" />
          <line x1="32" y1="38" x2="32" y2="46" stroke={accent} />
        </g>
      );
    case 'cheetah':
      return (
        <g stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M20,24 L32,16 L44,24 L42,45 L32,52 L22,45 Z" fill={accent} fillOpacity="0.15" />
          <polyline points="25,36 27,43" stroke={accent} />
          <polyline points="39,36 37,43" stroke={accent} />
          <circle cx="26" cy="31" r="1.6" fill={stroke} stroke="none" />
          <circle cx="38" cy="31" r="1.6" fill={stroke} stroke="none" />
          <polyline points="20,24 17,16 24,20" />
          <polyline points="44,24 47,16 40,20" />
        </g>
      );
    case 'turtle':
      return (
        <g stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polygon points="32,15 45,23 45,41 32,49 19,41 19,23" fill={accent} fillOpacity="0.18" />
          <polygon points="32,23 39,28 39,36 32,41 25,36 25,28" stroke={accent} />
          <line x1="32" y1="15" x2="32" y2="23" />
          <line x1="19" y1="23" x2="25" y2="28" />
          <line x1="45" y1="23" x2="39" y2="28" />
          <line x1="19" y1="41" x2="25" y2="36" />
          <line x1="45" y1="41" x2="39" y2="36" />
        </g>
      );
    case 'raven':
      return (
        <g stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M18,36 C20,20 30,14 40,18 L50,24 L39,29 L43,48 L24,48 Z" fill={accent} fillOpacity="0.16" />
          <circle cx="33" cy="23" r="1.6" fill={accent} stroke="none" />
          <line x1="25" y1="36" x2="36" y2="36" stroke={accent} />
          <line x1="27" y1="41" x2="38" y2="41" />
        </g>
      );
    case 'dolphin':
      return (
        <g stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path
            d="M16,38 C20,20 36,16 46,24 C40,29 41,36 46,42 C37,46 25,46 16,38 Z"
            fill={accent}
            fillOpacity="0.16"
          />
          <path d="M29,21 L32,13 L36,20" stroke={accent} />
          <circle cx="37" cy="27" r="1.5" fill={accent} stroke="none" />
        </g>
      );
  }
}

export const RunnerAvatarSvg: React.FC<RunnerAvatarSvgProps> = ({
  animalClass,
  avatar,
  size = 44,
  className = '',
}) => {
  const { bgShape, primaryColor, accentColor, pattern, emblemScale } = avatar;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={`AgentRunner Avatar (${animalClass})`}
      className={className}
    >
      <defs>
        <radialGradient id={`u7-av-${animalClass}`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor={primaryColor} stopOpacity="0.24" />
          <stop offset="100%" stopColor="#081229" stopOpacity="0.96" />
        </radialGradient>
      </defs>

      {bgShape === 'hexagon' && (
        <polygon
          points="32,3 57,17 57,47 32,61 7,47 7,17"
          fill={`url(#u7-av-${animalClass})`}
          stroke={primaryColor}
          strokeWidth="2"
        />
      )}
      {bgShape === 'circle' && (
        <circle
          cx="32"
          cy="32"
          r="28"
          fill={`url(#u7-av-${animalClass})`}
          stroke={primaryColor}
          strokeWidth="2"
        />
      )}
      {bgShape === 'shield' && (
        <path
          d="M10,12 L32,5 L54,12 L52,37 C50,49 32,59 32,59 C32,59 14,49 12,37 Z"
          fill={`url(#u7-av-${animalClass})`}
          stroke={primaryColor}
          strokeWidth="2"
        />
      )}
      {bgShape === 'diamond' && (
        <polygon
          points="32,4 60,32 32,60 4,32"
          fill={`url(#u7-av-${animalClass})`}
          stroke={primaryColor}
          strokeWidth="2"
        />
      )}

      {pattern === 'orbit' && (
        <ellipse
          cx="32"
          cy="32"
          rx="23"
          ry="10"
          transform="rotate(-22 32 32)"
          fill="none"
          stroke={accentColor}
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      )}
      {pattern === 'grid' && (
        <g stroke={primaryColor} strokeOpacity="0.18" strokeWidth="0.8">
          <line x1="16" y1="22" x2="48" y2="22" />
          <line x1="16" y1="42" x2="48" y2="42" />
          <line x1="22" y1="16" x2="22" y2="48" />
          <line x1="42" y1="16" x2="42" y2="48" />
        </g>
      )}
      {pattern === 'constellation' && (
        <g fill={accentColor} fillOpacity="0.55">
          <circle cx="16" cy="20" r="1.2" />
          <circle cx="49" cy="22" r="1.2" />
          <circle cx="47" cy="46" r="1.2" />
          <circle cx="17" cy="45" r="1.2" />
        </g>
      )}
      {pattern === 'pulse-free-ring' && (
        <circle
          cx="32"
          cy="32"
          r="21"
          fill="none"
          stroke={accentColor}
          strokeOpacity="0.35"
          strokeWidth="1"
        />
      )}

      <g transform={`translate(32 32) scale(${emblemScale}) translate(-32 -32)`}>
        {renderAnimalMotif(animalClass, primaryColor, accentColor)}
      </g>
    </svg>
  );
};
