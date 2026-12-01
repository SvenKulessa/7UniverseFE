import React from 'react';
import { SectorId } from '../types/agentRace';

export interface DomainPlanetMeta {
  sector: SectorId;
  planetName: string;
  productLabel: string;
  plainSummary: string;
  colors: [string, string, string];
}

export const DOMAIN_PLANET_CATALOG: Record<SectorId, DomainPlanetMeta> = {
  PRODUCT: {
    sector: 'PRODUCT',
    planetName: 'Orbit-Alpha · Innovation',
    productLabel: 'Produkt & Code',
    plainSummary: 'Saubere Architektur, TypeScript-Schnittstellen und mobile Performance-Budgets.',
    colors: ['#67E8F9', '#60A5FA', '#F9BF21'],
  },
  MARKET: {
    sector: 'MARKET',
    planetName: 'Nexa-Ring · Market Intel',
    productLabel: 'Markt & Fokus',
    plainSummary: 'Wettbewerbsanalyse, Micro-Scoping gegen Feature-Creep und faire Benchmarks.',
    colors: ['#B794F4', '#67E8F9', '#F9A8D4'],
  },
  GROWTH: {
    sector: 'GROWTH',
    planetName: 'Helios-7 · Growth Arena',
    productLabel: 'Wachstum & Social',
    plainSummary: 'Nachvollziehbare Creator-Kampagnen mit Rechteprüfung und PUBLICATION=HOLD.',
    colors: ['#F9BF21', '#4ADE80', '#67E8F9'],
  },
  RAG: {
    sector: 'RAG',
    planetName: 'Lumen-Nexus · Knowledge',
    productLabel: 'Wissen & RAG',
    plainSummary: 'Quellenbasierte Wissenssuche, Runbooks gegen Bus-Factor-1 und NOT_PROVEN-Schutz.',
    colors: ['#F9A8D4', '#B794F4', '#67E8F9'],
  },
  TRUST: {
    sector: 'TRUST',
    planetName: 'Aegis-Core · Security',
    productLabel: 'Sicherheit & DSGVO',
    plainSummary: 'Owner-Isolation, Schutz vor Token-Leaks, Deep-File-Scans und Datensparsamkeit.',
    colors: ['#F87171', '#F9BF21', '#67E8F9'],
  },
  PLATFORM: {
    sector: 'PLATFORM',
    planetName: 'Relay-Prime · Platform',
    productLabel: 'Infrastruktur & CI/CD',
    plainSummary: 'Service-Worker-Caches, Zero-Ops-Deployments und deterministische Checkpoints.',
    colors: ['#60A5FA', '#4ADE80', '#B794F4'],
  },
  QUALITY: {
    sector: 'QUALITY',
    planetName: 'Veritas-Gaia · Quality',
    productLabel: 'Prüfung & Barrierefreiheit',
    plainSummary: 'WCAG 2.2 AA Barrierefreiheit, 48px-Touch-Ziele und unabhängige Abnahmetests.',
    colors: ['#4ADE80', '#67E8F9', '#F9BF21'],
  },
};

interface DomainPlanetLogoProps {
  sector: SectorId;
  size?: number;
  className?: string;
  decorative?: boolean;
}

/**
 * Skaliertes SVG-Planeten-Logo für jede der 7 Universe-7 Domains / Produktwelten.
 * Strikt maximal 3 Universe-7 Farben pro Planet + neutrales tiefes Space-Shading (#081229).
 */
export const DomainPlanetLogo: React.FC<DomainPlanetLogoProps> = ({
  sector,
  size = 40,
  className = '',
  decorative = true,
}) => {
  const meta = DOMAIN_PLANET_CATALOG[sector];
  const [c1, c2, c3] = meta.colors;
  const gradId = `u7-planet-grad-${sector.toLowerCase()}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `Planeten-Logo ${meta.planetName} (${meta.productLabel})`}
      className={`shrink-0 ${className}`}
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.98" />
          <stop offset="55%" stopColor={c2} stopOpacity="0.88" />
          <stop offset="100%" stopColor="#081229" stopOpacity="0.98" />
        </radialGradient>
      </defs>

      {/* Subtle Outer Orbital Halo */}
      <circle
        cx="32"
        cy="32"
        r="28"
        fill="none"
        stroke={c1}
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Back Orbit Ring for Ringed / Dual-Ring Planets */}
      {(sector === 'MARKET' || sector === 'GROWTH' || sector === 'PLATFORM') && (
        <ellipse
          cx="32"
          cy="32"
          rx="27"
          ry="9"
          transform="rotate(-22 32 32)"
          fill="none"
          stroke={c3}
          strokeOpacity="0.55"
          strokeWidth="2.4"
        />
      )}

      {/* Main Planet Sphere */}
      <circle
        cx="32"
        cy="32"
        r="17"
        fill={`url(#${gradId})`}
        stroke={c1}
        strokeWidth="1.4"
      />

      {/* Domain-Specific Planetary Surface Motif */}
      {sector === 'PRODUCT' && (
        <g stroke="#081229" strokeOpacity="0.55" strokeWidth="1.5" fill="none">
          <path d="M22 28 L27 32 L22 36" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M42 28 L37 32 L42 36" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="30" y1="37" x2="34" y2="27" strokeLinecap="round" />
        </g>
      )}

      {sector === 'MARKET' && (
        <g stroke="#081229" strokeOpacity="0.55" strokeWidth="1.5" fill="none">
          <path d="M21 38 L28 31 L33 34 L42 25" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="42" cy="25" r="2" fill={c3} stroke="none" />
        </g>
      )}

      {sector === 'GROWTH' && (
        <g fill="none" stroke="#081229" strokeOpacity="0.55" strokeWidth="1.5">
          <path d="M21 36 C26 24, 38 24, 43 32" strokeLinecap="round" />
          <path d="M24 41 C30 34, 38 35, 42 38" strokeLinecap="round" />
        </g>
      )}

      {sector === 'RAG' && (
        <g stroke="#081229" strokeOpacity="0.6" strokeWidth="1.3">
          <line x1="25" y1="27" x2="38" y2="29" />
          <line x1="25" y1="27" x2="31" y2="39" />
          <line x1="38" y1="29" x2="31" y2="39" />
          <circle cx="25" cy="27" r="2.2" fill={c3} stroke="none" />
          <circle cx="38" cy="29" r="2.2" fill={c1} stroke="none" />
          <circle cx="31" cy="39" r="2.2" fill={c2} stroke="none" />
        </g>
      )}

      {sector === 'TRUST' && (
        <path
          d="M32 21 L40 24.5 V31.5 C40 36.8 36.4 40.8 32 42.5 C27.6 40.8 24 36.8 24 31.5 V24.5 Z"
          fill="#081229"
          fillOpacity="0.48"
          stroke={c2}
          strokeWidth="1.4"
        />
      )}

      {sector === 'PLATFORM' && (
        <g stroke="#081229" strokeOpacity="0.58" strokeWidth="1.5" fill="none">
          <rect x="24" y="25" width="16" height="4.5" rx="2" fill={c2} fillOpacity="0.55" />
          <rect x="24" y="34" width="16" height="4.5" rx="2" fill={c3} fillOpacity="0.55" />
        </g>
      )}

      {sector === 'QUALITY' && (
        <path
          d="M24.5 32.5 L29.5 37.5 L40 26.5"
          fill="none"
          stroke="#081229"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Front Ring Arc for Ringed Planets */}
      {(sector === 'MARKET' || sector === 'GROWTH' || sector === 'PLATFORM') && (
        <path
          d="M 8 42 A 27 9 -22 0 0 56 22"
          fill="none"
          stroke={c1}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}

      {/* Tilted Equatorial Arc for Non-Ringed Planets */}
      {(sector === 'PRODUCT' || sector === 'RAG' || sector === 'TRUST' || sector === 'QUALITY') && (
        <ellipse
          cx="32"
          cy="32"
          rx="24"
          ry="7.5"
          transform="rotate(18 32 32)"
          fill="none"
          stroke={c3}
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
      )}

      {/* Orbiting Moon */}
      <circle
        cx={sector === 'TRUST' || sector === 'RAG' ? 14 : 50}
        cy={sector === 'GROWTH' ? 14 : 18}
        r="3.8"
        fill={c3}
        stroke="#081229"
        strokeWidth="1.2"
      />
    </svg>
  );
};
