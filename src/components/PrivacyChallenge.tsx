import React, { useState } from 'react';
import { MapPinOff, MapPin, ShieldCheck, KeyRound } from 'lucide-react';

interface PrivacyChallengeProps {
  onNotify: (msg: string) => void;
}

export const PrivacyChallenge: React.FC<PrivacyChallengeProps> = ({ onNotify }) => {
  const [optIn, setOptIn] = useState(false);
  const [coarseSectorLabel, setCoarseSectorLabel] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>(
    'Standortfreigabe standardmäßig AUS. Keine Übertragung, keine Hintergrundüberwachung.'
  );

  const handleEnable = () => {
    if (!navigator.geolocation) {
      setOptIn(false);
      setStatusMsg('Geolocation im Browser nicht verfügbar. Spiele jederzeit ohne Standort weiter.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Strictly coarse rounding (~11km grid), kept ONLY in local state, never transmitted
        const coarseLat = Math.round(pos.coords.latitude * 10) / 10;
        const coarseLon = Math.round(pos.coords.longitude * 10) / 10;
        setOptIn(true);
        setCoarseSectorLabel(`Grob-Raster ${coarseLat.toFixed(1)}°, ${coarseLon.toFixed(1)}° (nur lokal)`);
        setStatusMsg('Lokales Grob-Raster aktiv. Keine Speicherung auf Servern, keine Verknüpfung mit Runner-ID.');
        onNotify('Lokale Privacy-Challenge aktiviert (nur lokal im Speicher).');
      },
      () => {
        setOptIn(false);
        setCoarseSectorLabel(null);
        setStatusMsg('Standort nicht freigegeben. Vollständige Spielbarkeit über die Sektor-Alternative aktiv.');
      },
      { enableHighAccuracy: false, timeout: 4000, maximumAge: 600000 }
    );
  };

  const handleDisable = () => {
    setOptIn(false);
    setCoarseSectorLabel(null);
    setStatusMsg('Standortfreigabe sofort deaktiviert und lokaler Grobraster-Wert gelöscht.');
    onNotify('Standortfreigabe abgeschaltet.');
  };

  return (
    <section
      aria-label="Privacy Challenge"
      className="u7-panel rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4 sm:p-5 space-y-4 text-xs"
    >
      <div className="flex items-start justify-between gap-2 border-b border-slate-400/15 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-[#F8FAFC]">
            Privacy Challenge (Optionale lokale Standort-Aufgabe)
          </h3>
          <p className="text-slate-400">
            Standardmäßig ausgeschaltet · Grob aufgelöst · Keine Übertragung · Keine Identitätsverknüpfung.
          </p>
        </div>
        {optIn ? (
          <MapPin className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
        ) : (
          <MapPinOff className="h-4 w-4 text-slate-400" aria-hidden="true" />
        )}
      </div>

      <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 space-y-2">
        <p className="text-slate-200">{statusMsg}</p>
        {coarseSectorLabel && (
          <p className="font-mono text-[#67E8F9]">{coarseSectorLabel}</p>
        )}
        <div className="flex flex-wrap gap-2 pt-1">
          {!optIn ? (
            <button
              type="button"
              onClick={handleEnable}
              className="min-h-[42px] rounded-lg border border-[#67E8F9]/40 bg-[#0d1b3a] px-3.5 font-semibold text-[#67E8F9]"
            >
              Ausdrücklich lokal testen (Grob-Raster)
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDisable}
              className="min-h-[42px] rounded-lg bg-[#F87171] px-3.5 font-bold text-[#081229]"
            >
              Standort sofort abschalten
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setCoarseSectorLabel('Virtueller Sektor-Knoten: Universe-7 Orbit (ohne Standort)');
              onNotify('Alternative ohne Standortfreigabe aktiviert.');
            }}
            className="min-h-[42px] rounded-lg border border-slate-400/25 px-3.5 text-slate-200 hover:border-[#F9BF21]"
          >
            Ohne Standortfreigabe spielen
          </button>
        </div>
      </div>

      {/* Inactive External Identity / OAuth Connectors */}
      <div className="rounded-xl border border-slate-400/15 bg-[#081229] p-3 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-slate-300">
          <KeyRound className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <span>Externe Identitätskonnektoren (Inaktive Adapter · Keine neuen Provider)</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {['Google OAuth (HOLD)', 'GitHub Identity (HOLD)', 'Social Provider (HOLD)'].map((c) => (
            <div
              key={c}
              className="flex items-center justify-between rounded-lg border border-slate-400/10 bg-[#0d1b3a] px-2.5 py-2 text-[11px] text-slate-400"
            >
              <span>{c}</span>
              <ShieldCheck className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
