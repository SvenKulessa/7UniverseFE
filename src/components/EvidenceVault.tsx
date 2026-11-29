import React, { useState } from 'react';
import { ShieldCheck, Lock, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { EvidenceRecord, TechnicalRewardType } from '../types/agentRace';
import { validateRewardClaim } from '../engine/gameSecurity';
import { CONSOLIDATED_VIE_RECORDS } from '../data/brandOSData';

interface EvidenceVaultProps {
  evidence: EvidenceRecord[];
  onNotify: (msg: string) => void;
}

export const EvidenceVault: React.FC<EvidenceVaultProps> = ({ evidence, onNotify }) => {
  const [testMissionId, setTestMissionId] = useState('prod-arch-102');
  const [testReward, setTestReward] = useState<TechnicalRewardType>('PROGRESS');
  const [simResult, setSimResult] = useState<string | null>(null);
  const [showVieRegistry, setShowVieRegistry] = useState(false);

  const runExclusionCheck = () => {
    const check = validateRewardClaim({
      missionId: testMissionId,
      rewardType: testReward,
      existingEvidence: evidence,
      evidenceTimestampIso: new Date().toISOString(),
    });
    setSimResult(check.reason);
    onNotify(check.reason);
  };

  return (
    <section
      aria-label="Evidence Tresor, Belohnungsregeln und VIE Asset-Register"
      className="u7-panel u7-glass rounded-2xl border border-slate-400/20 p-4 sm:p-5 space-y-4 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-400/15 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-[#F8FAFC]">
            Evidence Vault & VIE-Register
          </h3>
          <p className="text-slate-400">
            Serverseitige atomare Punktevergabe & Visual Intelligence Engine Asset-Prüfsummen.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowVieRegistry((v) => !v)}
          aria-expanded={showVieRegistry}
          className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#67E8F9]/35 bg-[#081229] px-3 text-[11px] font-medium text-[#67E8F9]"
        >
          <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showVieRegistry ? 'Regeln zeigen' : `VIE-Assets (${CONSOLIDATED_VIE_RECORDS.length})`}</span>
        </button>
      </div>

      {showVieRegistry ? (
        <div className="space-y-2.5">
          <div className="text-[11px] text-slate-300">
            Jedes VIE-Asset dokumentiert Asset-ID, Branding-Version, Herkunft, Lizenzstatus, SHA-256, Freigabestatus und Verwendungszweck:
          </div>
          <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {CONSOLIDATED_VIE_RECORDS.map((asset) => (
              <li
                key={asset.assetId}
                className="rounded-xl border border-slate-400/20 bg-[#081229]/90 p-3 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#67E8F9]">{asset.assetId}</span>
                  <span className="font-mono text-[10px] text-[#F9BF21]">
                    {asset.approvalStatus} · {asset.licenseStatus}
                  </span>
                </div>
                <div className="text-slate-200">{asset.purpose}</div>
                <div className="text-[11px] text-slate-400">
                  Herkunft: {asset.origin} · Format: {asset.formatAndResolution} · Runner: {asset.agentRunner}
                </div>
                <div className="font-mono text-[10px] text-slate-400 break-all">
                  SHA-256: {asset.sha256}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          {/* Documented Technical vs Marketing Rules */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-400/15 bg-[#081229] p-3 space-y-1.5">
              <div className="font-semibold text-[#67E8F9]">Technische Belohnungen</div>
              <div className="font-mono text-slate-200 tabular-nums">
                PROGRESS = 5 · QUICK_WIN = 15 · X_VIE_POST = 40
              </div>
              <p className="text-[11px] text-slate-400">
                Niemals gleichzeitig PROGRESS und QUICK_WIN für dieselbe Arbeit.
              </p>
            </div>

            <div className="rounded-xl border border-slate-400/15 bg-[#081229] p-3 space-y-1.5">
              <div className="font-semibold text-[#F9BF21]">Marketingwertung (getrennt)</div>
              <div className="font-mono text-slate-200 tabular-nums">
                5/Besucher · 20/Abo · 150/Google-Freigabe
              </div>
              <p className="text-[11px] text-slate-400">
                Ausschließlich mit verifiziertem Provider-Readback.
              </p>
            </div>
          </div>

          {/* Mutual Exclusion Rule Tester */}
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#F8FAFC]">
                Ausschlussprüfung (PROGRESS vs. QUICK_WIN)
              </span>
              <Lock className="h-3.5 w-3.5 text-[#F9BF21]" aria-hidden="true" />
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={testMissionId}
                onChange={(e) => setTestMissionId(e.target.value)}
                aria-label="Missions-ID für Regelprüfung"
                className="min-h-[42px] flex-1 rounded-lg border border-slate-400/25 bg-[#0d1b3a] px-3 font-mono text-[#F8FAFC]"
              />
              <select
                aria-label="Belohnungstyp"
                value={testReward}
                onChange={(e) => setTestReward(e.target.value as TechnicalRewardType)}
                className="min-h-[42px] rounded-lg border border-slate-400/25 bg-[#0d1b3a] px-2.5 font-mono text-[#F8FAFC]"
              >
                <option value="PROGRESS">PROGRESS (5)</option>
                <option value="QUICK_WIN">QUICK_WIN (15)</option>
                <option value="X_VIE_POST">X_VIE_POST (40)</option>
              </select>
              <button
                type="button"
                onClick={runExclusionCheck}
                className="min-h-[42px] rounded-lg bg-[#67E8F9] px-3 font-bold text-[#081229]"
              >
                Regel prüfen
              </button>
            </div>
            {simResult && (
              <p className="flex items-center gap-1.5 text-[#4ADE80]" role="status">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{simResult}</span>
              </p>
            )}
          </div>

          {/* Local Evidence Records */}
          <div className="space-y-2">
            <div className="font-semibold text-slate-300">Dokumentierte lokale Nachweise</div>
            {evidence.length === 0 ? (
              <p className="text-slate-400">
                Noch keine lokalen Nachweise erzeugt.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {evidence.map((ev) => (
                  <li
                    key={ev.id}
                    className="rounded-lg border border-slate-400/15 bg-[#081229] p-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <span className="flex items-center gap-1.5 font-semibold text-[#F8FAFC]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#67E8F9]" aria-hidden="true" />
                        <span>{ev.missionId}</span>
                      </span>
                      <span className="block font-mono text-[10px] text-slate-400">
                        SHA-256: {ev.hashSha256.slice(0, 20)}… · {ev.notes}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#F9BF21]">
                      {ev.status} · {ev.pointsAwarded} reale Pkt
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
};
