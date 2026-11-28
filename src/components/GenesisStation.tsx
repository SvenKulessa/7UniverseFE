import React, { useState } from 'react';
import { LangGraphStage } from '../types/agentRace';

interface GenesisStationProps {
  currentStage: LangGraphStage;
  completedCount: number;
  reducedMotion?: boolean;
  onSelectGenesis: () => void;
}

export const GenesisStation: React.FC<GenesisStationProps> = ({
  currentStage,
  completedCount,
  reducedMotion = false,
  onSelectGenesis,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative flex items-center justify-center">
        {/* Outer Rotating Telemetry Meridian Ring (Static under Reduced Motion) */}
        <svg
          viewBox="0 0 180 180"
          aria-hidden="true"
          className={`pointer-events-none absolute h-36 w-36 sm:h-44 sm:w-44 ${
            reducedMotion ? '' : 'u7-orbit-spin'
          }`}
        >
          <circle
            cx="90"
            cy="90"
            r="84"
            fill="none"
            stroke="#67E8F9"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="14 8 4 8"
          />
          <circle
            cx="90"
            cy="90"
            r="76"
            fill="none"
            stroke="#F9BF21"
            strokeOpacity="0.4"
            strokeWidth="1"
            strokeDasharray="24 18"
          />
          <circle cx="90" cy="6" r="2.5" fill="#F9BF21" />
          <circle cx="90" cy="174" r="2.5" fill="#67E8F9" />
        </svg>

        <button
          type="button"
          onClick={onSelectGenesis}
          aria-label="Hero Globe Zero Vorschau und GENESIS-Zentrale öffnen"
          className="group relative flex h-28 w-28 sm:h-36 sm:w-36 items-center justify-center rounded-full border border-[#67E8F9]/60 bg-[#081229]/95 shadow-[0_0_48px_rgba(103,232,249,0.22)] transition-transform duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-[#F9BF21]"
        >
          {!imgFailed ? (
            <img
              src="/src/assets/images/genesis_globe_zero_1795892714268.jpg"
              alt="Hero Globe Zero Vorschau-Platzhalter – GENESIS Raumstation"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full rounded-full object-cover opacity-95 transition-opacity group-hover:opacity-100"
            />
          ) : (
            <svg viewBox="0 0 120 120" className="h-full w-full p-2" aria-hidden="true">
              <circle cx="60" cy="60" r="46" fill="none" stroke="#67E8F9" strokeWidth="1.5" />
              <ellipse cx="60" cy="60" rx="46" ry="18" fill="none" stroke="#F9BF21" strokeWidth="1.2" />
              <ellipse cx="60" cy="60" rx="18" ry="46" fill="none" stroke="#67E8F9" strokeOpacity="0.6" strokeWidth="1" />
              <circle cx="60" cy="60" r="14" fill="#67E8F9" fillOpacity="0.2" stroke="#67E8F9" strokeWidth="1.5" />
            </svg>
          )}

          <span className="pointer-events-none absolute -bottom-2.5 rounded-md border border-[#F9BF21]/60 bg-[#081229] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#F9BF21]">
            HERO GLOBE · GENESIS
          </span>
        </button>
      </div>

      <div className="mt-4 text-[11px] text-slate-300">
        <span className="font-mono text-[#67E8F9]">{currentStage}</span>
        <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
        <span className="tabular-nums">{completedCount} lokal abgeschlossen</span>
      </div>
      <div className="mt-0.5 font-mono text-[10px] text-slate-400">
        Vorschau-Platzhalter (Original Hero Globe Zero via Repo)
      </div>
    </div>
  );
};
