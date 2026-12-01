import React, { useState } from 'react';
import { Download, Copy, Check, ShieldAlert, UserPlus, Sparkles, BookOpen, Users, Package } from 'lucide-react';
import {
  AgentRunnerProfile,
  AnimalClass,
  AvatarConfig,
  RuntimeStatusState,
  SectorId,
} from '../types/agentRace';
import {
  ANIMAL_CLASSES,
  CANONICAL_SECTORS,
  CONCEPT_CHARACTER_REFERENCES,
  HARD_SKILL_OPTIONS,
  SOFT_SKILL_OPTIONS,
} from '../data/universeData';
import { RunnerAvatarSvg } from './RunnerAvatarSvg';
import { MonkeyWithTalerSvg } from './MonkeyWithTalerSvg';
import { IGameApiAdapter } from '../adapters/GameApiAdapter';

interface AgentAvatarEditorProps {
  profile: AgentRunnerProfile;
  runtime: RuntimeStatusState;
  adapter: IGameApiAdapter;
  onUpdateProfile: (next: AgentRunnerProfile) => void;
  onClickTalerRecruitSabrina?: () => void;
  onNotify: (text: string) => void;
}

const GENESIS_STEPS = [
  '1. Spielregeln lesen',
  '2. Pseudonym wählen',
  '3. Tierklasse wählen',
  '4. Hard & Soft Skills',
  '5. Haupt- & Nebenfähigkeit',
  '6. Universe-Profil',
  '7. Avatar-Editor & 1080×1080 PNG',
  '8. GIF & Eintrittschallenge (DEMO_ONLY)',
  '9. Datenschutz & Regeln bestätigen',
  '10. Server-Registrierung / Gast-Kandidat',
];

function drawAnimalMotifOnCanvas(
  ctx: CanvasRenderingContext2D,
  animal: AnimalClass,
  cx: number,
  cy: number,
  scale: number,
  stroke: string,
  accent: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * 7.5, scale * 7.5);
  ctx.translate(-32, -32);
  ctx.strokeStyle = stroke;
  ctx.fillStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const poly = (pts: Array<[number, number]>, close = true) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    if (close) ctx.closePath();
    ctx.stroke();
  };

  switch (animal) {
    case 'fox':
      poly([[32, 14], [20, 26], [24, 48], [32, 53], [40, 48], [44, 26]]);
      poly([[20, 26], [16, 14], [27, 20]], false);
      poly([[44, 26], [48, 14], [37, 20]], false);
      break;
    case 'owl':
      ctx.beginPath();
      ctx.arc(32, 33, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(26, 31, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(38, 31, 5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'wolf':
      poly([[32, 12], [18, 26], [21, 46], [32, 53], [43, 46], [46, 26]]);
      poly([[18, 26], [17, 12], [27, 19]], false);
      poly([[46, 26], [47, 12], [37, 19]], false);
      break;
    case 'cheetah':
      poly([[20, 24], [32, 16], [44, 24], [42, 45], [32, 52], [22, 45]]);
      poly([[25, 36], [27, 43]], false);
      poly([[39, 36], [37, 43]], false);
      break;
    case 'turtle':
      poly([[32, 15], [45, 23], [45, 41], [32, 49], [19, 41], [19, 23]]);
      poly([[32, 23], [39, 28], [39, 36], [32, 41], [25, 36], [25, 28]]);
      break;
    case 'raven':
      ctx.beginPath();
      ctx.moveTo(18, 36);
      ctx.bezierCurveTo(20, 20, 30, 14, 40, 18);
      ctx.lineTo(50, 24);
      ctx.lineTo(39, 29);
      ctx.lineTo(43, 48);
      ctx.lineTo(24, 48);
      ctx.closePath();
      ctx.stroke();
      break;
    case 'dolphin':
      ctx.beginPath();
      ctx.moveTo(16, 38);
      ctx.bezierCurveTo(20, 20, 36, 16, 46, 24);
      ctx.bezierCurveTo(40, 29, 41, 36, 46, 42);
      ctx.bezierCurveTo(37, 46, 25, 46, 16, 38);
      ctx.stroke();
      break;
  }
  ctx.restore();
}

export const AgentAvatarEditor: React.FC<AgentAvatarEditorProps> = ({
  profile,
  runtime,
  adapter,
  onUpdateProfile,
  onClickTalerRecruitSabrina,
  onNotify,
}) => {
  const [activeStep, setActiveStep] = useState<number>(profile.genesisStep || 1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [registerStatus, setRegisterStatus] = useState<string | null>(null);
  const [registerPending, setRegisterPending] = useState(false);

  const shareUrl = `https://capital-ai.online/agent-race?runner=${encodeURIComponent(
    profile.pseudonym || 'AgentRunner'
  )}`;

  const updateField = <K extends keyof AgentRunnerProfile>(
    key: K,
    value: AgentRunnerProfile[K]
  ) => {
    onUpdateProfile({
      ...profile,
      [key]: value,
      genesisStep: Math.max(profile.genesisStep, activeStep),
    });
  };

  const updateAvatar = (patch: Partial<AvatarConfig>) => {
    updateField('avatar', { ...profile.avatar, ...patch });
  };

  const toggleSkill = (listKey: 'hardSkills' | 'softSkills', skill: string) => {
    const current = profile[listKey];
    const next = current.includes(skill)
      ? current.filter((s) => s !== skill)
      : [...current, skill].slice(0, 5);
    updateField(listKey, next);
  };

  const handleCopyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      onNotify('Profillink in die Zwischenablage kopiert.');
    } catch {
      onNotify('Kopieren nicht möglich — Link kann direkt markiert werden.');
    }
  };

  const handleExport1080Png = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Universe-7 Background
    ctx.fillStyle = '#081229';
    ctx.fillRect(0, 0, 1080, 1080);

    // Subtle cosmic radial highlight
    const grad = ctx.createRadialGradient(540, 470, 60, 540, 470, 480);
    grad.addColorStop(0, `${profile.universeColor}33`);
    grad.addColorStop(1, '#08122900');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    // 7-Color Universe-7 Spectral Top Bar
    const spectrum = ['#67E8F9', '#B794F4', '#F9BF21', '#F9A8D4', '#F87171', '#60A5FA', '#4ADE80'];
    spectrum.forEach((hex, idx) => {
      ctx.fillStyle = hex;
      ctx.fillRect(36 + idx * (1008 / 7), 36, 1008 / 7, 8);
    });

    // Outer frame
    ctx.strokeStyle = profile.avatar.primaryColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, 1008, 1008);

    // Deterministic Original CAPITAL-AI Logo Compositing (top-left)
    const logoImg = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = '/assets/aistudio/capital-ai-avatar-1024x1024_ca86d9dd.png';
    });
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(116, 118, 48, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(logoImg, 68, 70, 96, 96);
      ctx.restore();
    }

    // Orbital telemetry circle
    ctx.strokeStyle = profile.avatar.accentColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(540, 450, 285, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Custom original animal motif
    drawAnimalMotifOnCanvas(
      ctx,
      profile.animalClass,
      540,
      450,
      profile.avatar.emblemScale,
      profile.avatar.primaryColor,
      profile.avatar.accentColor
    );

    // Branding Header
    ctx.fillStyle = '#67E8F9';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CAPITAL-AI · UNIVERSE 7', 540, 112);

    // AgentRunner Name
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(profile.pseudonym || 'AgentRunner', 540, 825);

    // Class & Sector
    ctx.fillStyle = '#F9BF21';
    ctx.font = '600 30px monospace';
    ctx.fillText(
      `${profile.animalClass.toUpperCase()} · SEKTOR ${profile.currentSector} · #Agentrunner`,
      540,
      885
    );

    // Canonical footer URL
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 26px monospace';
    ctx.fillText('capital-ai.online/agent-race', 540, 968);

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `agentrunner-${(profile.pseudonym || 'universe7')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')}-1080x1080.png`;
    link.href = dataUrl;
    link.click();

    setExportStatus('1080×1080 PNG lokal exportiert (Original-Branding).');
    onNotify('1080×1080 PNG-Profilbild exportiert.');
  };

  const handleServerRegisterCandidate = async () => {
    if (!profile.rulesAccepted || !profile.privacyAccepted) {
      setRegisterStatus(
        'Bitte bestätige zuerst Schritt 9 (Spielregeln & Datenschutz).'
      );
      return;
    }
    setRegisterPending(true);
    try {
      const res = await adapter.joinAsGuestCandidate({
        pseudonym: profile.pseudonym,
        animalClass: profile.animalClass,
        idempotencyKey: `genesis-${profile.runnerId}-${Date.now()}`,
      });
      setRegisterStatus(
        `${res.message} AgentRunner lokal für Marketplace-Prompt-Listings freigeschaltet.`
      );
      onUpdateProfile({
        ...profile,
        localGenesisRegistered: true,
        serverRegistered: Boolean(res.accepted && res.runnerId),
        genesisStep: 10,
      });
      onNotify(
        `${profile.pseudonym} registriert — Agent Prompts können jetzt direkt im Marketplace angeboten werden.`
      );
    } finally {
      setRegisterPending(false);
    }
  };

  return (
    <section
      aria-label="AgentRunner Genesis Einrichtungsprozess"
      className="u7-panel rounded-2xl border border-slate-400/20 bg-[#0a1633]/90 p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
            AgentRunner Genesis — 10-Schritte-Einrichtung
          </h2>
          <p className="text-xs text-slate-300">
            Jeder AgentRunner gehört ausschließlich seinem bestätigten Besitzer. #Agentrunner allein begründet keine Autorisierung.
          </p>
        </div>
        <span className="font-mono text-xs text-[#F9BF21]">
          {profile.serverRegistered ? 'SERVER_REGISTERED' : 'LOKAL / NOT_PROVEN'}
        </span>
      </div>

      {/* Step Selector Strip */}
      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-2" role="tablist" aria-label="Genesis Schritte">
        {GENESIS_STEPS.map((label, idx) => {
          const stepNum = idx + 1;
          const isActive = activeStep === stepNum;
          return (
            <button
              key={stepNum}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStep(stepNum)}
              className={`min-h-[40px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                  : 'border-slate-400/20 bg-[#081229] text-slate-300 hover:border-slate-300/40'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Main Content Split: Step Controls Left + Live Card & Export Right */}
      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          {activeStep === 1 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-2 text-xs text-slate-200">
              <h3 className="font-display text-sm font-bold text-[#67E8F9]">
                1. Spielregeln & Governance
              </h3>
              <p>
                • Keine erfundenen Punkte oder simulierten Live-Spielerzahlen. Lokale Durchläufe dienen der Vorbereitung und vergeben 0 reale Punkte.
              </p>
              <p>
                • Technische Belohnungen (PROGRESS 5, QUICK_WIN 15, X_VIE_POST 40) und Marketing-Wertungen (5 / 20 / 150) werden strikt getrennt ausgewiesen.
              </p>
              <p>
                • Veröffentlichung, OAuth-Erweiterungen und kostenpflichtige Aktionen stehen unter PUBLICATION=HOLD und ADDITIONAL_BUDGET_EUR=0.
              </p>
            </div>
          )}

          {activeStep === 2 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3">
              <label htmlFor="genesis-pseudonym" className="block text-xs font-semibold text-[#67E8F9]">
                2. Pseudonym wählen (freiwilliger Anzeigename, 2–32 Zeichen)
              </label>
              <input
                id="genesis-pseudonym"
                type="text"
                maxLength={32}
                value={profile.pseudonym}
                onChange={(e) => updateField('pseudonym', e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-sm text-[#F8FAFC]"
              />
              <p className="text-xs text-slate-400">
                Bevorzugter Chatname gemäß MCP-Standard: <span className="font-mono text-slate-200">{profile.pseudonym || 'Runner'} · #Agentrunner</span>
              </p>
            </div>
          )}

          {activeStep === 3 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3">
              <h3 className="text-xs font-semibold text-[#67E8F9]">
                3. Kanonische Tierklasse auswählen
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {ANIMAL_CLASSES.map((ac) => {
                  const selected = profile.animalClass === ac.id;
                  return (
                    <button
                      key={ac.id}
                      type="button"
                      onClick={() => updateField('animalClass', ac.id)}
                      aria-pressed={selected}
                      className={`rounded-xl border p-3 text-left transition-colors min-h-[60px] ${
                        selected
                          ? 'border-[#F9BF21] bg-[#F9BF21]/10'
                          : 'border-slate-400/20 bg-[#0d1b3a] hover:border-slate-300/40'
                      }`}
                    >
                      <div className="font-mono text-xs font-bold text-[#F8FAFC] uppercase">
                        {ac.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-300">{ac.trait}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeStep === 4 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-[#67E8F9]">
                  4a. Hard Skills (bis zu 5 wählen)
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {HARD_SKILL_OPTIONS.map((sk) => {
                    const active = profile.hardSkills.includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkill('hardSkills', sk)}
                        aria-pressed={active}
                        className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                          active
                            ? 'border-[#67E8F9] bg-[#67E8F9]/15 text-[#67E8F9]'
                            : 'border-slate-400/20 bg-[#0d1b3a] text-slate-300'
                        }`}
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#F9BF21]">
                  4b. Soft Skills (bis zu 5 wählen)
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SOFT_SKILL_OPTIONS.map((sk) => {
                    const active = profile.softSkills.includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkill('softSkills', sk)}
                        aria-pressed={active}
                        className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                          active
                            ? 'border-[#F9BF21] bg-[#F9BF21]/15 text-[#F9BF21]'
                            : 'border-slate-400/20 bg-[#0d1b3a] text-slate-300'
                        }`}
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeStep === 5 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3">
              <h3 className="text-xs font-semibold text-[#67E8F9]">
                5. Haupt- und Nebenfähigkeit definieren
              </h3>
              <p className="text-[11px] text-slate-400">
                Hinweis: Fähigkeiten dürfen kreativ gewählt werden, beeinflussen ohne freigegebenen Spielvertrag aber keine reale Punktwertung.
              </p>
              <div>
                <label htmlFor="primary-ab" className="block text-xs text-slate-300">
                  Hauptfähigkeit
                </label>
                <input
                  id="primary-ab"
                  type="text"
                  value={profile.primaryAbility}
                  onChange={(e) => updateField('primaryAbility', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-xs text-[#F8FAFC]"
                />
              </div>
              <div>
                <label htmlFor="secondary-ab" className="block text-xs text-slate-300">
                  Nebenfähigkeit
                </label>
                <input
                  id="secondary-ab"
                  type="text"
                  value={profile.secondaryAbility}
                  onChange={(e) => updateField('secondaryAbility', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-xs text-[#F8FAFC]"
                />
              </div>
            </div>
          )}

          {activeStep === 6 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3">
              <h3 className="text-xs font-semibold text-[#67E8F9]">
                6. Universe-Profil & Startsektor wählen
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CANONICAL_SECTORS.map((sec) => {
                  const active = profile.currentSector === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        onUpdateProfile({
                          ...profile,
                          currentSector: sec.id as SectorId,
                          universeColor: sec.color,
                        });
                      }}
                      className={`min-h-[46px] rounded-lg border p-2 text-left text-xs ${
                        active
                          ? 'border-[#F8FAFC] bg-[#0d1b3a]'
                          : 'border-slate-400/20 bg-[#0d1b3a]/60'
                      }`}
                    >
                      <span className="font-mono font-bold" style={{ color: sec.color }}>
                        {sec.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeStep === 7 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3 text-xs">
              <h3 className="font-semibold text-[#67E8F9]">
                7. Lokaler Avatar-Editor (Originalmotiv)
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="av-shape" className="block text-slate-300">Rahmenform</label>
                  <select
                    id="av-shape"
                    value={profile.avatar.bgShape}
                    onChange={(e) =>
                      updateAvatar({ bgShape: e.target.value as AvatarConfig['bgShape'] })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-2.5 text-slate-100"
                  >
                    <option value="hexagon">Hexagon</option>
                    <option value="circle">Orbital-Kreis</option>
                    <option value="shield">Aegis-Schild</option>
                    <option value="diamond">Raute</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="av-pattern" className="block text-slate-300">Hintergrundmuster</label>
                  <select
                    id="av-pattern"
                    value={profile.avatar.pattern}
                    onChange={(e) =>
                      updateAvatar({ pattern: e.target.value as AvatarConfig['pattern'] })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-2.5 text-slate-100"
                  >
                    <option value="orbit">Orbit-Ring</option>
                    <option value="grid">Koordinaten-Gitter</option>
                    <option value="constellation">Sternbild</option>
                    <option value="pulse-free-ring">Prüfring (statisch)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="av-primary" className="block text-slate-300">Primärfarbe</label>
                  <select
                    id="av-primary"
                    value={profile.avatar.primaryColor}
                    onChange={(e) => updateAvatar({ primaryColor: e.target.value })}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-2.5 text-slate-100"
                  >
                    {CANONICAL_SECTORS.map((s) => (
                      <option key={s.id} value={s.color}>
                        {s.name} ({s.color})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="av-scale" className="block text-slate-300">
                    Motiv-Skalierung ({profile.avatar.emblemScale.toFixed(2)}×)
                  </label>
                  <input
                    id="av-scale"
                    type="range"
                    min="0.8"
                    max="1.2"
                    step="0.05"
                    value={profile.avatar.emblemScale}
                    onChange={(e) => updateAvatar({ emblemScale: Number(e.target.value) })}
                    className="mt-2 w-full accent-[#67E8F9]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeStep === 8 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-[#F9BF21]">
                  8. GIF & Erstellungs-Prompt (Vorgeschlagene Eintrittschallenge)
                </h3>
                <span className="font-mono text-[#F9BF21]">DEMO_ONLY</span>
              </div>
              <p className="text-slate-400">
                Avatar-Upload und tatsächlicher GIF-Eintrittsworkflow sind noch nicht als produktiv implementiert nachgewiesen. Lokale Eingaben bleiben im Browser.
              </p>
              <label htmlFor="gif-prompt" className="block text-slate-300">
                GIF-Erstellungs-Prompt (als UNTRUSTED_DATA behandelt)
              </label>
              <textarea
                id="gif-prompt"
                rows={3}
                value={profile.entryGifPrompt}
                onChange={(e) => updateField('entryGifPrompt', e.target.value)}
                className="w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] p-2.5 text-xs text-[#F8FAFC]"
              />
              <div className="flex items-center gap-3 rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-3">
                <Sparkles className="h-5 w-5 shrink-0 text-[#67E8F9]" aria-hidden="true" />
                <div>
                  <div className="font-medium text-[#F8FAFC]">
                    Lokale GIF-Vorschau-Kachel (DEMO_ONLY)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Kein Server-Upload durchgeführt · Motiv: {profile.animalClass} · {profile.currentSector}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeStep === 9 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3 text-xs">
              <h3 className="font-semibold text-[#67E8F9]">
                9. Datenschutz- und Spielregeln bestätigen
              </h3>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-3">
                <input
                  type="checkbox"
                  checked={profile.rulesAccepted}
                  onChange={(e) => updateField('rulesAccepted', e.target.checked)}
                  className="h-4 w-4 accent-[#67E8F9]"
                />
                <span>Ich akzeptiere die Spielregeln, Evidenz-Pflichten und HOLD-Governance.</span>
              </label>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-3">
                <input
                  type="checkbox"
                  checked={profile.privacyAccepted}
                  onChange={(e) => updateField('privacyAccepted', e.target.checked)}
                  className="h-4 w-4 accent-[#67E8F9]"
                />
                <span>Ich stimme der Datensparsamkeit (keine Token im LocalStorage, kein Tracking) zu.</span>
              </label>
            </div>
          )}

          {activeStep === 10 && (
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3 text-xs">
              <h3 className="font-semibold text-[#67E8F9]">
                10. Serverseitige Registrierung (Gast-Kandidat)
              </h3>
              <p className="text-slate-300">
                Endpunkt-Kandidat: <code className="text-[#F9BF21]">POST /api/agent-race/join</code> · 24h HttpOnly-Session-Cookie · Referenz-Kapazitätslimit: {runtime.guestCapacityCap} Gast-Runner (keine aktive Teilnehmerzahl).
              </p>
              <button
                type="button"
                disabled={registerPending}
                onClick={handleServerRegisterCandidate}
                className="flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F9BF21] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#F9BF21]/90 disabled:opacity-50"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {registerPending
                    ? 'Prüfe Backend-Readback…'
                    : 'AgentRunner serverseitig registrieren (Kandidat)'}
                </span>
              </button>
              {registerStatus && (
                <p className="rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-2.5 text-slate-200" role="status">
                  {registerStatus}
                </p>
              )}
            </div>
          )}

          {/* Step Navigation Buttons */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={activeStep <= 1}
              onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
              className="min-h-[44px] rounded-lg border border-slate-400/25 px-4 py-2 text-xs font-medium text-slate-200 disabled:opacity-40"
            >
              Zurück
            </button>
            <button
              type="button"
              disabled={activeStep >= 10}
              onClick={() => setActiveStep((s) => Math.min(10, s + 1))}
              className="min-h-[44px] rounded-lg bg-[#67E8F9] px-4 py-2 text-xs font-bold text-[#081229] disabled:opacity-40"
            >
              Nächster Schritt
            </button>
          </div>
        </div>

        {/* Right: Live Profile Card + 1080x1080 PNG Export + Concept References */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#67E8F9]/30 bg-[#081229] p-5 text-center">
            <div className="mx-auto flex justify-center">
              <RunnerAvatarSvg
                animalClass={profile.animalClass}
                avatar={profile.avatar}
                size={128}
              />
            </div>
            <div className="mt-3 font-display text-lg font-bold text-[#F8FAFC]">
              {profile.pseudonym || 'AgentRunner'}
            </div>
            <div className="mt-1 font-mono text-xs text-[#F9BF21]">
              {profile.animalClass.toUpperCase()} · {profile.currentSector} · #Agentrunner
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-400">
              capital-ai.online/agent-race
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleExport1080Png}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#67E8F9] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#67E8F9]/90"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>1080×1080 PNG exportieren</span>
              </button>

              <div className="flex items-center gap-2 rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-2">
                <a
                  href={`#runner-${encodeURIComponent(profile.pseudonym)}`}
                  className="min-w-0 flex-1 truncate text-left font-mono text-[11px] text-[#67E8F9] hover:underline"
                >
                  {shareUrl}
                </a>
                <button
                  type="button"
                  onClick={handleCopyProfileLink}
                  aria-label="Profillink kopieren"
                  className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border border-slate-400/25 bg-[#081229] text-slate-200 hover:border-[#67E8F9]"
                >
                  {copiedLink ? (
                    <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {exportStatus && (
                <p className="text-[11px] text-[#4ADE80]" role="status">
                  {exportStatus}
                </p>
              )}
            </div>
          </div>

          {/* Profil-Module: Sternen-Logbuch & jaja Buddy aktivieren/ausblenden + Inventar & Team */}
          <div className="rounded-xl border border-[#67E8F9]/35 bg-[#081229]/90 p-4 text-xs space-y-3">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#67E8F9]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Profil-Schalter: Sternen-Logbuch &amp; jaja Buddy</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-2.5">
                <div>
                  <div className="font-semibold text-[#F8FAFC]">Sternen-Logbuch sichtbar</div>
                  <div className="text-[11px] text-slate-400">
                    Halb aufgeklapptes 3D-Logbuch mit Blättern, BI/BA &amp; Claim 7.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.starbookVisible !== false}
                  onClick={() => {
                    const nextVis = profile.starbookVisible === false;
                    updateField('starbookVisible', nextVis);
                    onNotify(
                      nextVis
                        ? 'Sternen-Logbuch im Profil aktiviert.'
                        : 'Sternen-Logbuch unsichtbar geschaltet.'
                    );
                  }}
                  className={`min-h-[40px] min-w-[76px] rounded-lg border px-3 font-mono font-bold ${
                    profile.starbookVisible !== false
                      ? 'border-[#67E8F9] bg-[#67E8F9]/20 text-[#67E8F9]'
                      : 'border-slate-500/40 bg-[#081229] text-slate-400'
                  }`}
                >
                  {profile.starbookVisible !== false ? 'AKTIV' : 'AUS'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-2.5">
                <div>
                  <div className="font-semibold text-[#F8FAFC]">jaja Buddy aktivieren</div>
                  <div className="text-[11px] text-slate-400">
                    Begleitender Copilot-Indikator im Live-HUD &amp; Cockpit.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(profile.jajaBuddyActive)}
                  onClick={() => {
                    const nextBuddy = !profile.jajaBuddyActive;
                    updateField('jajaBuddyActive', nextBuddy);
                    onNotify(
                      nextBuddy
                        ? 'jaja Buddy im Profil aktiviert.'
                        : 'jaja Buddy deaktiviert.'
                    );
                  }}
                  className={`min-h-[40px] min-w-[76px] rounded-lg border px-3 font-mono font-bold ${
                    profile.jajaBuddyActive
                      ? 'border-[#4ADE80] bg-[#4ADE80]/20 text-[#4ADE80]'
                      : 'border-slate-500/40 bg-[#081229] text-slate-400'
                  }`}
                >
                  {profile.jajaBuddyActive ? 'AKTIV' : 'AUS'}
                </button>
              </div>
            </div>

            {/* Inventar & Team Roster */}
            <div className="border-t border-slate-400/15 pt-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold text-[#F9BF21]">
                  <Package className="h-4 w-4" aria-hidden="true" />
                  <span>Mein Inventar ({profile.inventory?.length ?? 0})</span>
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px] text-[#4ADE80]">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Team: {profile.teamAllies?.length ?? 0}</span>
                </span>
              </div>

              {(!profile.inventory || profile.inventory.length === 0) ? (
                <p className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2.5 text-[11px] text-slate-400">
                  Noch keine Funde im Inventar. Tipp: Blättere im Sternen-Logbuch auf Seite 3 und drücke auf die grüne 7 zwischen Claim {'{ 7 }'} Claim!
                </p>
              ) : (
                <div className="space-y-2">
                  {profile.inventory.map((item) =>
                    item.id === 'inv-pippi-monkey' ? (
                      <MonkeyWithTalerSvg
                        key={item.id}
                        talerUsed={item.talerUsed}
                        onClickTaler={onClickTalerRecruitSabrina}
                      />
                    ) : (
                      <div
                        key={item.id}
                        className="rounded-lg border border-slate-400/20 bg-[#0d1b3a] p-2.5"
                      >
                        <div className="font-semibold text-[#F8FAFC]">{item.name}</div>
                        <div className="text-[11px] text-slate-300">{item.description}</div>
                      </div>
                    )
                  )}
                </div>
              )}

              {profile.teamAllies && profile.teamAllies.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {profile.teamAllies.map((ally) => (
                    <li
                      key={ally.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#4ADE80]/45 bg-[#4ADE80]/10 p-2.5"
                    >
                      <div>
                        <div className="font-mono font-bold text-[#4ADE80]">{ally.handle}</div>
                        <div className="text-[11px] text-slate-200">{ally.role}</div>
                      </div>
                      <span className="font-mono text-[10px] text-[#F9BF21]">IM TEAM</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Concept Characters Reference Notice (Never auto-registered) */}
          <div className="rounded-xl border border-slate-400/20 bg-[#081229]/90 p-3.5 text-xs space-y-3">
            <div className="flex items-center gap-2 font-semibold text-slate-200">
              <ShieldAlert className="h-4 w-4 text-[#F87171]" aria-hidden="true" />
              <span>Konzeptreferenzen (nicht automatisch registriert)</span>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2">
              <img
                src="/assets/aistudio/Screenshot_20261128_173100_d9a9c224.jpg"
                alt="DOBBIE Agent 002 Konzept-Referenzkarte"
                className="h-24 w-14 shrink-0 rounded border border-slate-400/25 object-cover"
              />
              <div className="text-[11px] text-slate-300">
                <div className="font-semibold text-[#F9BF21]">DOBBIE · Agent 002 Referenz</div>
                <p className="mt-0.5 text-slate-400">
                  Dokumentiert +5 PR-Fortschritt, +15 Quick Win und +40 X + VIE ohne automatische Profilübernahme.
                </p>
              </div>
            </div>
            <ul className="space-y-1 text-[11px] text-slate-400">
              {CONCEPT_CHARACTER_REFERENCES.map((ref) => (
                <li key={ref.name} className="flex items-center justify-between gap-2">
                  <span>
                    <strong className="font-mono text-slate-200">{ref.name}</strong> · {ref.domain}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">REFERENZ</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
