import React, { useState } from 'react';
import { ShieldCheck, FileCheck2, PlayCircle, AlertTriangle, Lock } from 'lucide-react';
import {
  COMPLIANCE_CHECKLIST,
  LiveComplianceAuditResult,
  PRIVACY_POLICY_SECTIONS,
  evaluateLiveCompliance,
} from '../data/privacyComplianceData';
import { AccessibilityPreferences, AgentRunnerProfile, RuntimeStatusState } from '../types/agentRace';

interface PrivacyComplianceCenterProps {
  profile: AgentRunnerProfile;
  runtime: RuntimeStatusState;
  a11y: AccessibilityPreferences;
  onNotify: (msg: string) => void;
}

export const PrivacyComplianceCenter: React.FC<PrivacyComplianceCenterProps> = ({
  profile,
  runtime,
  a11y,
  onNotify,
}) => {
  const [auditResult, setAuditResult] = useState<LiveComplianceAuditResult | null>(() =>
    evaluateLiveCompliance({
      profile,
      runtime,
      a11y,
      hasLocalStorageSecrets: false,
    })
  );

  const handleRunLiveAudit = () => {
    let hasSuspiciousStorageToken = false;
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i)?.toLowerCase() ?? '';
        if (key.includes('secret') || key.includes('jwt') || key.includes('api_key')) {
          hasSuspiciousStorageToken = true;
          break;
        }
      }
    } catch {
      hasSuspiciousStorageToken = false;
    }

    const res = evaluateLiveCompliance({
      profile,
      runtime,
      a11y,
      hasLocalStorageSecrets: hasSuspiciousStorageToken,
    });
    setAuditResult(res);
    onNotify(
      `Compliance-Prüfung abgeschlossen: ${res.passedChecks}/${res.totalChecks} direkt bestätigt, ${res.holdCount} HOLD, ${res.notProvenCount} NOT_PROVEN.`
    );
  };

  return (
    <section
      aria-label="Datenschutz-Richtlinien und Compliance-Prüfung"
      className="u7-panel rounded-2xl border border-[#60A5FA]/40 bg-[#0a1633]/90 p-4 sm:p-5 space-y-5 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
        <div>
          <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
            Datenschutz-Richtlinien (DSGVO) &amp; Compliance-Prüfung
          </h3>
          <p className="text-slate-300">
            Transparente Spiel-Richtlinien inkl. Prüfung gegen DSGVO, EU AI Act, WCAG 2.2 AA / BFSG, DSA und PSD2/eCommerce HOLD.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunLiveAudit}
          className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#4ADE80] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#4ADE80]/90 whitespace-nowrap"
        >
          <PlayCircle className="h-4 w-4" aria-hidden="true" />
          <span>Compliance-Prüfung ausführen</span>
        </button>
      </div>

      {/* Live Audit Summary */}
      {auditResult && (
        <div
          role="region"
          aria-live="polite"
          aria-label="Live Compliance Prüfbericht"
          className="rounded-xl border border-[#4ADE80]/40 bg-[#081229]/90 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#4ADE80]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                Laufzeit-Prüfung: {auditResult.passedChecks}/{auditResult.totalChecks} VERIFIED ·{' '}
                {auditResult.holdCount} HOLD · {auditResult.notProvenCount} NOT_PROVEN
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {new Date(auditResult.executedAt).toLocaleTimeString('de-DE')}
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {auditResult.checks.map((chk) => {
              const badgeColor =
                chk.status === 'VERIFIED'
                  ? '#4ADE80'
                  : chk.status === 'HOLD'
                    ? '#F9BF21'
                    : chk.status === 'BLOCKED'
                      ? '#F87171'
                      : '#67E8F9';
              return (
                <div
                  key={chk.id}
                  className="rounded-xl border border-slate-400/20 bg-[#0d1b3a] p-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#F8FAFC]">{chk.label}</span>
                    <span
                      className="font-mono text-[10px] font-bold shrink-0"
                      style={{ color: badgeColor }}
                    >
                      {chk.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">{chk.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Privacy Policy Sections */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-[#67E8F9]">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>Spiel-Datenschutzrichtlinien (DSGVO-Übersicht)</span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {PRIVACY_POLICY_SECTIONS.map((sec) => (
            <article
              key={sec.id}
              className="rounded-xl border border-slate-400/20 bg-[#081229]/85 p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="font-bold text-[#60A5FA]">{sec.articleRef}</span>
                <span className="text-[#4ADE80]">AKTIV</span>
              </div>
              <h4 className="font-display text-sm font-bold text-[#F8FAFC]">{sec.title}</h4>
              <p className="text-slate-300 leading-relaxed">{sec.summary}</p>
              <p className="font-mono text-[11px] text-slate-400">
                Schutzmaßnahme: {sec.technicalControl}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* Compliance Matrix against Regulatory Frameworks */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-[#F9BF21]">
          <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          <span>Compliance-Prüfmatrix gegen geltende Vorgaben</span>
        </div>

        <ul className="space-y-2">
          {COMPLIANCE_CHECKLIST.map((item) => {
            const color =
              item.status === 'VERIFIED'
                ? '#4ADE80'
                : item.status === 'HOLD'
                  ? '#F9BF21'
                  : item.status === 'BLOCKED'
                    ? '#F87171'
                    : '#67E8F9';
            return (
              <li
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-400/20 bg-[#081229]/85 p-3"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#B794F4]">
                      {item.framework}
                    </span>
                    <span className="font-semibold text-[#F8FAFC]">{item.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-300">{item.expectation}</p>
                  <p className="font-mono text-[10px] text-slate-400">{item.verificationNote}</p>
                </div>
                <span
                  className="shrink-0 self-start sm:self-center rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold"
                  style={{ borderColor: `${color}66`, color }}
                >
                  {item.status}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex items-start gap-2 rounded-xl border border-[#F9BF21]/40 bg-[#F9BF21]/10 p-3 text-[11px] text-[#F9BF21]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Hinweis: Diese Compliance-Prüfung dokumentiert den technischen Ist-Zustand in der Vorschau (`PRIVATE_DEMO_ONLY`) und ersetzt keine formelle anwaltliche Rechtsberatung vor Produktivschaltung.
          </span>
        </div>
      </div>
    </section>
  );
};
