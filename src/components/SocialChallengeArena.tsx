import React, { useEffect, useState } from 'react';
import { Copy, Check, Lock, FileCheck } from 'lucide-react';
import { computeSha256Hex } from '../engine/gameSecurity';

interface SocialChallengeArenaProps {
  runnerName: string;
  onNotify: (msg: string) => void;
}

const DRAFT_ADAPTERS = [
  { name: 'Visual Intelligence Engine', status: 'HOLD · DRAFT_ADAPTER' },
  { name: 'Growth Intelligence Engine', status: 'HOLD · DRAFT_ADAPTER' },
  { name: 'SmartClip', status: 'HOLD · DRAFT_ADAPTER' },
  { name: 'News Hub', status: 'HOLD · DRAFT_ADAPTER' },
  { name: 'Distribution Pipeline (PR #1027)', status: 'HOLD · VERIFY_BEFORE_PUBLISH' },
];

export const SocialChallengeArena: React.FC<SocialChallengeArenaProps> = ({
  runnerName,
  onNotify,
}) => {
  const [caption, setCaption] = useState(
    `AgentRunner ${runnerName} in Universe 7 – CREATE. CONNECT. COMPETE. EVOLVE. #Agentrunner https://capital-ai.online/agent-race`
  );
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [budgetZeroConfirmed, setBudgetZeroConfirmed] = useState(true);
  const [assetHash, setAssetHash] = useState<string>('Berechne SHA-256…');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    let active = true;
    computeSha256Hex(`social-dual-001|${runnerName}|${caption}`).then((hex) => {
      if (active) setAssetHash(hex);
    });
    return () => {
      active = false;
    };
  }, [runnerName, caption]);

  const publishPrompt = [
    `[PUBLICATION=HOLD · KEINE AUTOMATISCHE AUSFÜHRUNG]`,
    `Challenge: social-dual-001`,
    `Plattform 1: Instagram (1080×1080 PNG)`,
    `Plattform 2: YouTube (MP4-Short)`,
    `VIE-Asset-Hash (SHA-256): ${assetHash}`,
    `Zusatzbudget: 0 EUR`,
    `Rechteprüfung: ${rightsConfirmed && consentConfirmed ? 'VORBEREITET (Provider-Readback offen)' : 'UNVOLLSTÄNDIG'}`,
    `Caption:\n${caption}`,
  ].join('\n');

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(publishPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
      onNotify('Veröffentlichungs-Prompt kopiert (Status bleibt HOLD).');
    } catch {
      onNotify('Kopieren fehlgeschlagen.');
    }
  };

  return (
    <section
      aria-label="Social Challenge Arena social-dual-001"
      className="u7-panel rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4 sm:p-5 space-y-4 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-400/15 pb-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
            Social Challenge Arena — social-dual-001
          </h2>
          <p className="text-slate-300">
            Ziel: Nachweisbare Ergebnisse auf mindestens zwei Plattformen (Instagram 1080×1080 PNG & YouTube MP4-Short).
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-lg border border-[#F87171]/40 bg-[#F87171]/10 px-2.5 py-1 font-mono text-[11px] text-[#F87171]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>PUBLICATION=HOLD</span>
        </span>
      </div>

      {/* Media Previews */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 space-y-2">
          <div className="flex items-center justify-between font-semibold text-[#F9BF21]">
            <span>Instagram-Entwurf (1080×1080 PNG)</span>
            <span className="font-mono text-[10px]">1:1</span>
          </div>
          <div className="relative flex aspect-square max-h-56 w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-slate-400/20 bg-[#050c1d]">
            <img
              src="/assets/aistudio/file_000000002a6082439e9b9100ba616d28_eb2b9d33.png"
              alt="CAPITAL-AI RACE3 #Agentrunner Emblem"
              className="h-full w-full object-contain"
            />
            <span className="absolute bottom-2 rounded bg-[#081229]/90 px-2 py-0.5 font-mono text-[10px] text-[#67E8F9]">
              Runner: {runnerName} · #Agentrunner
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 space-y-2">
          <div className="flex items-center justify-between font-semibold text-[#F87171]">
            <span>YouTube-Entwurf (MP4-Short)</span>
            <span className="font-mono text-[10px]">20s · HOLD</span>
          </div>
          <div className="flex h-56 w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-slate-400/20 bg-[#050c1d]">
            <video
              src="/assets/aistudio/AgentRunner_Find_Pippi_20s_1__c0b0dd26.mp4"
              controls
              preload="metadata"
              aria-label="AgentRunner Find Pippi 20s Short Vorschau (PUBLICATION=HOLD)"
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </div>

      {/* Caption & Rights Check */}
      <div className="space-y-3">
        <div>
          <label htmlFor="social-caption" className="block font-semibold text-slate-200">
            Caption-Editor
          </label>
          <textarea
            id="social-caption"
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-400/30 bg-[#081229] p-2.5 text-[#F8FAFC]"
          />
        </div>

        <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 space-y-2">
          <div className="font-semibold text-[#67E8F9]">Rechte-, Kosten- & Einwilligungsprüfung</div>
          <label className="flex min-h-[38px] cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={rightsConfirmed}
              onChange={(e) => setRightsConfirmed(e.target.checked)}
              className="h-4 w-4 accent-[#67E8F9]"
            />
            <span>Eigene Medienrechte für alle Motive bestätigt</span>
          </label>
          <label className="flex min-h-[38px] cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="h-4 w-4 accent-[#67E8F9]"
            />
            <span>Einwilligung & Account-Autorisierung vor Provider-Aufruf vorhanden</span>
          </label>
          <label className="flex min-h-[38px] cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={budgetZeroConfirmed}
              onChange={(e) => setBudgetZeroConfirmed(e.target.checked)}
              className="h-4 w-4 accent-[#67E8F9]"
            />
            <span>Zusatzbudget = 0 EUR (keine kostenpflichtigen Boosts)</span>
          </label>
        </div>

        <div className="rounded-lg border border-slate-400/20 bg-[#081229] p-3 font-mono text-[11px]">
          <div className="flex items-center gap-1.5 text-slate-300">
            <FileCheck className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
            <span>SHA-256 Asset-Hash:</span>
          </div>
          <div className="mt-1 break-all text-[#67E8F9]">{assetHash}</div>
        </div>
      </div>

      {/* Draft Adapters */}
      <div className="rounded-xl border border-slate-400/15 bg-[#081229] p-3">
        <div className="font-semibold text-slate-200">Vorbereitete Draft-Adapter (HOLD)</div>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {DRAFT_ADAPTERS.map((ad) => (
            <li
              key={ad.name}
              className="flex items-center justify-between rounded-md border border-slate-400/10 bg-[#0d1b3a] px-2.5 py-1.5 text-[11px]"
            >
              <span className="text-slate-200">{ad.name}</span>
              <span className="font-mono text-[#F9BF21]">{ad.status}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Copyable Publish Prompt */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={copyPrompt}
          className="flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F9BF21] px-4 py-2 font-bold text-[#081229]"
        >
          {copiedPrompt ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Veröffentlichungsprompt kopieren (Kein Auto-Publish)</span>
        </button>
        <span className="text-[11px] text-slate-400">
          Alle Provider-Aktionen bleiben HOLD bis Readback bestätigt ist.
        </span>
      </div>
    </section>
  );
};
