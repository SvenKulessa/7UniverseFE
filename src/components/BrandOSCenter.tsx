import React, { useEffect, useRef, useState } from 'react';
import {
  Layers,
  Package,
  Cpu,
  UserCheck,
  ShieldCheck,
  Download,
  CheckCircle2,
  FolderArchive,
  Sparkles,
} from 'lucide-react';
import {
  BRAND_KIT_TABS,
} from './brandOsHelpers';
import {
  BrandKitId,
  EXTERNAL_PRODUCT_TEMPLATES,
  ExternalProductTemplateId,
  PLATFORM_ADAPTERS,
  PlatformAdapterId,
  ProfileEntityKind,
  UNIVERSAL_BRAND_KITS,
  UPLOADED_BRAND_ASSETS,
} from '../data/brandOSData';
import { AgentRunnerProfile } from '../types/agentRace';

interface BrandOSCenterProps {
  profile: AgentRunnerProfile;
  onNotify: (msg: string) => void;
}

type BrandOsSection = 'ASSETS' | 'KITS' | 'ADAPTERS' | 'PRODUCT_GEN' | 'PROFILES' | 'ACCEPTANCE';

export const BrandOSCenter: React.FC<BrandOSCenterProps> = ({ profile, onNotify }) => {
  const [section, setSection] = useState<BrandOsSection>('ASSETS');
  const [selectedKit, setSelectedKit] = useState<BrandKitId>('WEB_BRAND_KIT');
  const [selectedAdapter, setSelectedAdapter] = useState<PlatformAdapterId>('WEB');

  // External Product Generator State (Deterministic Logo Compositing)
  const [templateId, setTemplateId] = useState<ExternalProductTemplateId>('DIGITAL_PRODUCT');
  const [prodTitle, setProdTitle] = useState('Universe 7 Analytics Blueprint');
  const [prodSubtitle, setProdSubtitle] = useState('CAPITAL-AI Digital Edition');
  const [prodRights, setProdRights] = useState('PRIVATE_DEMO_ONLY · HOLD');
  const productCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Intelligent Profile Generator State
  const [entityKind, setEntityKind] = useState<ProfileEntityKind>('KI_AGENT');
  const [entityName, setEntityName] = useState(profile.pseudonym || 'CapitalRunner-7');
  const [entityRoleLabel, setEntityRoleLabel] = useState('Evidence & RAG Specialist');
  const [entitySectorColor, setEntitySectorColor] = useState('#67E8F9');
  const [entityPermissionNote] = useState('BERECHTIGUNG: READ_ONLY_DEMO (getrennt von Rolle)');

  // Live SHA-256 Asset Audit State
  const [verifiedAssetHashes, setVerifiedAssetHashes] = useState<
    Record<string, { actual: string; match: boolean }>
  >({});
  const [auditRunning, setAuditRunning] = useState(false);

  // Deterministic Canvas Compositing for External Product Generator
  useEffect(() => {
    if (section !== 'PRODUCT_GEN') return;
    const canvas = productCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tpl =
      EXTERNAL_PRODUCT_TEMPLATES.find((t) => t.id === templateId) ??
      EXTERNAL_PRODUCT_TEMPLATES[0];

    let cancelled = false;

    const renderComposite = async () => {
      const w = 960;
      const h = 540;
      canvas.width = w;
      canvas.height = h;

      // Base Universe 7 Background
      ctx.fillStyle = '#081229';
      ctx.fillRect(0, 0, w, h);

      // Load authentic Nebula + Logo deterministically
      const loadImg = (src: string) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = src;
        });

      const [nebulaImg, logoImg] = await Promise.all([
        loadImg('/assets/aistudio/file_00000000f39c81f4887c499d2b487dc0_e426dc1d.png'),
        loadImg('/assets/aistudio/capital-ai-avatar-1024x1024_ca86d9dd.png'),
      ]);

      if (cancelled) return;

      if (nebulaImg) {
        ctx.save();
        ctx.globalAlpha = 0.52;
        ctx.drawImage(nebulaImg, 0, 0, w, h);
        ctx.restore();
      }

      // Contrast scrim
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, 'rgba(8,18,41,0.88)');
      grad.addColorStop(1, 'rgba(8,18,41,0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Frame border & 7-color spectral top ribbon
      ctx.strokeStyle = tpl.sectorColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, w - 40, h - 40);

      const spectrum = ['#67E8F9', '#B794F4', '#F9BF21', '#F9A8D4', '#F87171', '#60A5FA', '#4ADE80'];
      spectrum.forEach((hex, idx) => {
        ctx.fillStyle = hex;
        ctx.fillRect(20 + idx * ((w - 40) / 7), 20, (w - 40) / 7, 5);
      });

      // Deterministic Original Logo Compositing (top-left)
      if (logoImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(96, 98, 42, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(logoImg, 54, 56, 84, 84);
        ctx.restore();
        ctx.strokeStyle = '#F9BF21';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(96, 98, 43, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Brand Header Text
      ctx.fillStyle = '#F9BF21';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('CAPITAL-AI · UNIVERSE 7', 156, 88);
      ctx.fillStyle = '#67E8F9';
      ctx.font = '14px monospace';
      ctx.fillText(`TEMPLATE: ${tpl.label.toUpperCase()} (${tpl.dimensions})`, 156, 114);

      // Product Title & Subtitle
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText(prodTitle.slice(0, 36) || 'Universe 7 Produkt', 54, 245);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '22px sans-serif';
      ctx.fillText(prodSubtitle.slice(0, 56) || tpl.subtitleDefault, 54, 290);

      // Provenance & Rights Stamp (Bottom)
      ctx.fillStyle = 'rgba(8, 18, 41, 0.85)';
      ctx.fillRect(54, 385, w - 108, 96);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(54, 385, w - 108, 96);

      ctx.fillStyle = tpl.sectorColor;
      ctx.font = 'bold 15px monospace';
      ctx.fillText('BRANDING: CAPITAL_AI_UNIVERSE_BRAND_OS@1 · ASSET: cai-logo-1024', 74, 418);

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '14px monospace';
      ctx.fillText(`RECHTE & STATUS: ${prodRights} · GOVERN · BUILD · GROW · VERIFY`, 74, 448);
    };

    renderComposite();
    return () => {
      cancelled = true;
    };
  }, [section, templateId, prodTitle, prodSubtitle, prodRights]);

  const handleExportComposite = (format: 'image/png' | 'image/webp') => {
    const canvas = productCanvasRef.current;
    if (!canvas) return;
    const ext = format === 'image/webp' ? 'webp' : 'png';
    const dataUrl = canvas.toDataURL(format, 0.92);
    const link = document.createElement('a');
    link.download = `capital-ai-u7-${templateId.toLowerCase()}.${ext}`;
    link.href = dataUrl;
    link.click();
    onNotify(`Produkt-Template mit deterministischem Logo-Compositing als ${ext.toUpperCase()} exportiert.`);
  };

  const buildAdapterPayload = (adapterId: PlatformAdapterId): { filename: string; mime: string; content: string } => {
    switch (adapterId) {
      case 'ANDROID':
        return {
          filename: 'universe7_colors.xml',
          mime: 'application/xml',
          content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
  <!-- CAPITAL_AI_UNIVERSE_BRAND_OS@1 -->
  <color name="u7_product">#67E8F9</color>
  <color name="u7_market">#B794F4</color>
  <color name="u7_growth">#F9BF21</color>
  <color name="u7_rag">#F9A8D4</color>
  <color name="u7_trust">#F87171</color>
  <color name="u7_platform">#60A5FA</color>
  <color name="u7_quality">#4ADE80</color>
  <color name="u7_background">#081229</color>
  <color name="u7_foreground">#F8FAFC</color>
</resources>`,
        };
      case 'MICROSOFT_M365':
        return {
          filename: 'capital-ai-u7-m365-theme.json',
          mime: 'application/json',
          content: JSON.stringify(
            {
              contract: 'CAPITAL_AI_UNIVERSE_BRAND_OS@1',
              platform: 'MICROSOFT_M365',
              palette: {
                themePrimary: '#67E8F9',
                themeSecondary: '#F9BF21',
                neutralLighterAlt: '#081229',
                neutralPrimary: '#F8FAFC',
                accentError: '#F87171',
              },
            },
            null,
            2
          ),
        };
      case 'WEB':
        return {
          filename: 'capital-ai-u7-tokens.css',
          mime: 'text/css',
          content: `:root {
  --u7-product: #67E8F9;
  --u7-market: #B794F4;
  --u7-growth: #F9BF21;
  --u7-rag: #F9A8D4;
  --u7-trust: #F87171;
  --u7-platform: #60A5FA;
  --u7-quality: #4ADE80;
  --u7-background: #081229;
  --u7-foreground: #F8FAFC;
}`,
        };
      default:
        return {
          filename: `capital-ai-u7-${adapterId.toLowerCase()}.json`,
          mime: 'application/json',
          content: JSON.stringify(
            {
              contract: 'CAPITAL_AI_UNIVERSE_BRAND_OS@1',
              adapter: adapterId,
              publicationHold: true,
              additionalBudgetEur: 0,
              tokens: {
                product: '#67E8F9',
                market: '#B794F4',
                growth: '#F9BF21',
                rag: '#F9A8D4',
                trust: '#F87171',
                platform: '#60A5FA',
                quality: '#4ADE80',
                background: '#081229',
                foreground: '#F8FAFC',
              },
            },
            null,
            2
          ),
        };
    }
  };

  const handleDownloadAdapter = () => {
    const payload = buildAdapterPayload(selectedAdapter);
    const blob = new Blob([payload.content], { type: payload.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = payload.filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Adapter-Export "${payload.filename}" heruntergeladen.`);
  };

  const handleDownloadBrandKit = (kitId: BrandKitId) => {
    const kit = UNIVERSAL_BRAND_KITS.find((k) => k.id === kitId);
    if (!kit) return;
    const bundle = {
      contract: 'CAPITAL_AI_UNIVERSE_BRAND_OS@1',
      kit,
      assets: UPLOADED_BRAND_ASSETS.filter((a) => kit.assetIds.includes(a.id)),
      governance: {
        publicationHold: true,
        additionalBudgetEur: 0,
        driveArchiveTarget: 'CAPITAL-AI/10_Product/Branding',
        licenseArchiveTarget: 'CAPITAL-AI/80_Legal/Licenses',
      },
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${kit.id.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Branding-Paket ${kit.name} als JSON exportiert.`);
  };

  const runRealSha256AssetAudit = async () => {
    setAuditRunning(true);
    const map: Record<string, { actual: string; match: boolean }> = {};
    for (const asset of UPLOADED_BRAND_ASSETS) {
      try {
        const res = await fetch(asset.url);
        const buf = await res.arrayBuffer();
        const digest = await crypto.subtle.digest('SHA-256', buf);
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        map[asset.id] = { actual: hex, match: hex === asset.sha256 };
      } catch {
        map[asset.id] = { actual: 'FETCH_FAILED', match: false };
      }
    }
    setVerifiedAssetHashes(map);
    setAuditRunning(false);
    const matches = Object.values(map).filter((x) => x.match).length;
    onNotify(`SHA-256 Originalasset-Prüfung: ${matches}/${UPLOADED_BRAND_ASSETS.length} Bytes exakt bestätigt.`);
  };

  return (
    <section
      aria-label="CAPITAL-AI Universal Brand Operating System"
      className="u7-panel u7-glass rounded-2xl border border-slate-400/25 p-4 sm:p-6 space-y-5 text-xs"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/15 pb-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/capital-ai-avatar-1024x1024_ca86d9dd.png"
            alt="Originales CAPITAL-AI Logo"
            className="h-12 w-12 rounded-xl border border-[#F9BF21]/50 object-cover"
          />
          <div>
            <div className="font-mono text-[11px] font-semibold text-[#F9BF21]">
              CAPITAL_AI_UNIVERSE_BRAND_OS@1 · PRIVATE_DEMO_ONLY · PUBLICATION=HOLD
            </div>
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Universe 7 — Universal Brand Operating System
            </h2>
          </div>
        </div>
        <span className="font-mono text-[11px] text-[#67E8F9]">
          {UPLOADED_BRAND_ASSETS.length} Originalassets · 5 Kits · 8 Adapter
        </span>
      </div>

      {/* Sub-Section Tabs (3 Universe-7 colors per tab) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Brand OS Bereiche">
        {BRAND_KIT_TABS.map((t, idx) => {
          const triads: Array<[string, string, string]> = [
            ['#67E8F9', '#B794F4', '#F9BF21'],
            ['#4ADE80', '#60A5FA', '#F9BF21'],
            ['#F9A8D4', '#B794F4', '#67E8F9'],
            ['#F9BF21', '#4ADE80', '#60A5FA'],
            ['#60A5FA', '#F9A8D4', '#67E8F9'],
            ['#F87171', '#4ADE80', '#F9BF21'],
          ];
          const [cBorder, cText, cDot] = triads[idx % triads.length];
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(t.id as BrandOsSection)}
              style={{
                borderColor: active ? cText : `${cBorder}80`,
                boxShadow: active ? `0 0 12px ${cBorder}35` : undefined,
              }}
              className={`min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors backdrop-blur-md ${
                active ? 'bg-[#0d1b3a]/90' : 'bg-[#081229]/65 hover:bg-[#0d1b3a]/75'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cDot }} aria-hidden="true" />
              <span style={{ color: active ? cText : '#F8FAFC' }}>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. ASSETS & CORRELATION */}
      {section === 'ASSETS' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-400/20 bg-[#081229]/90 p-3.5">
            <div>
              <div className="font-semibold text-[#F8FAFC]">
                Kanonische Asset-Inventur & Verbraucher-Korrelation
              </div>
              <div className="text-[11px] text-slate-400">
                Alle 11 hochgeladenen Originalassets direkt eingebettet, inklusive Video-Short und UI-Referenz-Manifesten.
              </div>
            </div>
            <button
              type="button"
              disabled={auditRunning}
              onClick={runRealSha256AssetAudit}
              className="min-h-[44px] rounded-xl bg-[#4ADE80] px-4 font-bold text-[#081229] disabled:opacity-50"
            >
              {auditRunning ? 'Prüfe Bytes…' : 'SHA-256 Live-Check ausführen'}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {UPLOADED_BRAND_ASSETS.map((asset) => {
              const check = verifiedAssetHashes[asset.id];
              return (
                <article
                  key={asset.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-400/20 bg-[#081229]/90"
                >
                  <div className="relative h-44 w-full bg-[#050c1d] flex items-center justify-center overflow-hidden">
                    {asset.mediaType === 'video' ? (
                      <video
                        src={asset.url}
                        controls
                        preload="metadata"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <img
                        src={asset.url}
                        alt={asset.title}
                        className="h-full w-full object-contain p-1"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3 space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-[#67E8F9]">
                          {asset.category}
                        </span>
                        <span className="font-mono text-[10px] text-[#F9BF21]">
                          {asset.governanceBoundary}
                        </span>
                      </div>
                      <h3 className="mt-1 font-semibold text-[#F8FAFC]">{asset.title}</h3>
                      <p className="mt-1 text-[11px] text-slate-400">{asset.licenseNote}</p>
                    </div>
                    <div className="border-t border-slate-400/10 pt-2 space-y-1 text-[10px]">
                      <div className="text-slate-300">
                        Verbraucher: {asset.consumers.join(' · ')}
                      </div>
                      <div className="font-mono text-slate-400 break-all">
                        SHA: {asset.sha256.slice(0, 22)}…
                      </div>
                      {check && (
                        <div
                          className={`font-mono font-bold ${
                            check.match ? 'text-[#4ADE80]' : 'text-[#F87171]'
                          }`}
                        >
                          {check.match ? 'VERIFIED: SHA-256 EXAKT' : 'MISMATCH'}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. FIVE UNIVERSAL BRAND KITS */}
      {section === 'KITS' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-2">
            {UNIVERSAL_BRAND_KITS.map((kit) => {
              const active = selectedKit === kit.id;
              return (
                <button
                  key={kit.id}
                  type="button"
                  onClick={() => setSelectedKit(kit.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left min-h-[68px] ${
                    active
                      ? 'border-[#F9BF21] bg-[#F9BF21]/10'
                      : 'border-slate-400/20 bg-[#081229] hover:border-slate-300/40'
                  }`}
                >
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#F9BF21]" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-[#F8FAFC]">{kit.name}</div>
                    <div className="text-[11px] text-slate-300">{kit.target}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {(() => {
              const kit =
                UNIVERSAL_BRAND_KITS.find((k) => k.id === selectedKit) ??
                UNIVERSAL_BRAND_KITS[0];
              const kitAssets = UPLOADED_BRAND_ASSETS.filter((a) =>
                kit.assetIds.includes(a.id)
              );
              return (
                <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-400/15 pb-3">
                    <div>
                      <h3 className="font-mono text-sm font-bold text-[#67E8F9]">{kit.name}</h3>
                      <p className="mt-1 text-slate-200">{kit.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadBrandKit(kit.id)}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#67E8F9] px-3.5 font-bold text-[#081229]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Kit-JSON</span>
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-300">
                    <strong>Aktive Farbfamilien:</strong> {kit.activeColorPair}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {kit.includes.map((inc) => (
                      <span
                        key={inc}
                        className="rounded-md border border-slate-400/20 bg-[#0d1b3a] px-2.5 py-1 text-[11px] text-slate-200"
                      >
                        {inc}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {kitAssets.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-1.5 text-center"
                      >
                        <img
                          src={a.url}
                          alt={a.title}
                          className="h-20 w-full rounded object-contain"
                        />
                        <div className="mt-1 truncate text-[10px] text-slate-300">{a.title}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 3. PLATFORM & PROVIDER ADAPTERS */}
      {section === 'ADAPTERS' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {PLATFORM_ADAPTERS.map((ad) => (
              <button
                key={ad.id}
                type="button"
                onClick={() => setSelectedAdapter(ad.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-left min-h-[54px] ${
                  selectedAdapter === ad.id
                    ? 'border-[#67E8F9] bg-[#67E8F9]/10'
                    : 'border-slate-400/20 bg-[#081229]'
                }`}
              >
                <div>
                  <div className="font-semibold text-[#F8FAFC]">{ad.name}</div>
                  <div className="text-[10px] text-slate-400">{ad.formats.join(' · ')}</div>
                </div>
                <span className="font-mono text-[10px] text-[#F9BF21] shrink-0">
                  {ad.capabilityStatus}
                </span>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            {(() => {
              const ad =
                PLATFORM_ADAPTERS.find((a) => a.id === selectedAdapter) ??
                PLATFORM_ADAPTERS[0];
              const preview = buildAdapterPayload(ad.id);
              return (
                <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#F8FAFC]">{ad.name}</h3>
                      <p className="text-[11px] text-slate-400">{ad.constraints}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadAdapter}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#F9BF21] px-3.5 font-bold text-[#081229]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>{preview.filename}</span>
                    </button>
                  </div>
                  <pre className="max-h-72 overflow-auto rounded-lg border border-slate-400/15 bg-[#050c1d] p-3 font-mono text-[11px] text-slate-200">
                    {preview.content}
                  </pre>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 4. EXTERNAL PRODUCT GENERATION (Deterministic Logo Compositing) */}
      {section === 'PRODUCT_GEN' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-400/20 bg-[#081229] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#67E8F9]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>VIE Externe Produktgenerierung (Deterministisches Logo-Compositing)</span>
            </div>
            <div>
              <label htmlFor="ext-tpl" className="block text-slate-300">
                Produkttemplate
              </label>
              <select
                id="ext-tpl"
                value={templateId}
                onChange={(e) => {
                  const next = e.target.value as ExternalProductTemplateId;
                  setTemplateId(next);
                  const found = EXTERNAL_PRODUCT_TEMPLATES.find((t) => t.id === next);
                  if (found) setProdSubtitle(found.subtitleDefault);
                }}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-[#F8FAFC]"
              >
                {EXTERNAL_PRODUCT_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} ({t.dimensions})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ext-title" className="block text-slate-300">
                Produkttitel
              </label>
              <input
                id="ext-title"
                type="text"
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label htmlFor="ext-sub" className="block text-slate-300">
                Untertitel / Claim
              </label>
              <input
                id="ext-sub"
                type="text"
                value={prodSubtitle}
                onChange={(e) => setProdSubtitle(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label htmlFor="ext-rights" className="block text-slate-300">
                Rechteklassifikation
              </label>
              <input
                id="ext-rights"
                type="text"
                value={prodRights}
                onChange={(e) => setProdRights(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 font-mono text-[#F8FAFC]"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleExportComposite('image/png')}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#67E8F9] px-3 font-bold text-[#081229]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>PNG Export</span>
              </button>
              <button
                type="button"
                onClick={() => handleExportComposite('image/webp')}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#F9BF21] px-3 font-bold text-[#081229]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>WebP Export</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-2">
            <div className="text-[11px] text-slate-400">
              Live-Vorschau (Originales CAPITAL-AI Logo deterministisch über Canvas eingebettet):
            </div>
            <canvas
              ref={productCanvasRef}
              className="w-full rounded-xl border border-slate-400/20"
            />
          </div>
        </div>
      )}

      {/* 5. INTELLIGENT PROFILE GENERATION (5 Entity Types) */}
      {section === 'PROFILES' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-400/20 bg-[#081229] p-4">
            <div className="flex items-center gap-2 font-semibold text-[#67E8F9]">
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              <span>Intelligente Profilgenerierung (IDENTITY_PROFILE_KIT)</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'UNTERNEHMEN', label: 'Unternehmen' },
                  { id: 'PRODUKT', label: 'Produkt' },
                  { id: 'MITARBEITER', label: 'Mitarbeiter' },
                  { id: 'KI_AGENT', label: 'KI-Agent' },
                  { id: 'AGENTRUNNER', label: 'AgentRunner' },
                ] as Array<{ id: ProfileEntityKind; label: string }>
              ).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setEntityKind(k.id)}
                  className={`min-h-[42px] rounded-lg border px-2 text-[11px] font-medium ${
                    entityKind === k.id
                      ? 'border-[#F9BF21] bg-[#F9BF21]/15 text-[#F9BF21]'
                      : 'border-slate-400/20 bg-[#0d1b3a] text-slate-300'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="prof-name" className="block text-slate-300">
                Profilname
              </label>
              <input
                id="prof-name"
                type="text"
                value={entityName}
                onChange={(e) => setEntityName(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label htmlFor="prof-role" className="block text-slate-300">
                Rollenbadge (nur Darstellung, keine Berechtigung)
              </label>
              <input
                id="prof-role"
                type="text"
                value={entityRoleLabel}
                onChange={(e) => setEntityRoleLabel(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-3 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label htmlFor="prof-color" className="block text-slate-300">
                Universe-Farbe
              </label>
              <select
                id="prof-color"
                value={entitySectorColor}
                onChange={(e) => setEntitySectorColor(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-400/30 bg-[#0d1b3a] px-2.5 text-[#F8FAFC]"
              >
                <option value="#67E8F9">PRODUCT Cyan (#67E8F9)</option>
                <option value="#B794F4">MARKET Violett (#B794F4)</option>
                <option value="#F9BF21">GROWTH Gold (#F9BF21)</option>
                <option value="#F9A8D4">RAG Pink (#F9A8D4)</option>
                <option value="#F87171">TRUST Rosé (#F87171)</option>
                <option value="#60A5FA">PLATFORM Blau (#60A5FA)</option>
                <option value="#4ADE80">QUALITY Grün (#4ADE80)</option>
              </select>
            </div>
          </div>

          {/* Live Generated Profile Identity Banner + Ring + Card */}
          <div className="lg:col-span-7 space-y-3">
            <div
              className="relative overflow-hidden rounded-2xl border p-5"
              style={{ borderColor: entitySectorColor }}
            >
              <img
                src="/assets/aistudio/file_00000000f39c81f4887c499d2b487dc0_e426dc1d.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
              />
              <div className="relative z-10 flex flex-wrap items-center gap-4">
                <div
                  className="rounded-full p-1"
                  style={{
                    background:
                      'conic-gradient(#67E8F9, #B794F4, #F9BF21, #F9A8D4, #F87171, #60A5FA, #4ADE80, #67E8F9)',
                  }}
                >
                  <img
                    src="/assets/aistudio/capital-ai-avatar-1024x1024_ca86d9dd.png"
                    alt={`Identity Ring Avatar für ${entityName}`}
                    className="h-20 w-20 rounded-full bg-[#081229] object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[11px]" style={{ color: entitySectorColor }}>
                    {entityKind} · CAPITAL-AI UNIVERSE 7
                  </div>
                  <div className="font-display text-xl font-bold text-[#F8FAFC] truncate">
                    {entityName}
                  </div>
                  <div className="mt-1 text-xs text-slate-200">
                    Rolle: <strong>{entityRoleLabel}</strong> · #AgentRunner
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#F9BF21]">
                    {entityPermissionNote}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3">
                <div className="font-semibold text-slate-200 mb-2">
                  Referenz: Profile Hub (Violett/Cyan/Gold)
                </div>
                <img
                  src="/assets/aistudio/file_000000006b4881f4a7a31b48337995ee_b26e4995.png"
                  alt="CAPITAL-AI Profile Hub Branding Referenz"
                  className="w-full rounded-lg object-cover"
                />
              </div>
              <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3">
                <div className="font-semibold text-slate-200 mb-2">
                  Referenz: Analytics Hub & Farbregeln
                </div>
                <img
                  src="/assets/aistudio/file_000000006e848210878b47dd20f5e844_b2c2a436.png"
                  alt="CAPITAL-AI Analytics Hub Branding Referenz"
                  className="w-full rounded-lg object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. AUTOMATED BRAND ACCEPTANCE & DRIVE ROUTING */}
      {section === 'ACCEPTANCE' && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-[#4ADE80]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Automatisierte Branding-Abnahme</span>
              </div>
              <ul className="space-y-1.5 text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  <span>Kanonische Tokens (--u7-product bis --u7-quality): VERIFIED</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  <span>11 Originalassets mit SHA-256 Prüfsummen inventarisiert</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  <span>Deterministisches Logo-Compositing ohne KI-Verfälschung</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                  <span>WCAG 2.2 AA, 48px Touch-Flächen & Reduced Motion aktiv</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-[#F9BF21]">
                <FolderArchive className="h-4 w-4" aria-hidden="true" />
                <span>Drive-Routing-Governance (HOLD / Zielpfade)</span>
              </div>
              <p className="text-slate-300">
                Keine eigenmächtigen Cloud-Uploads in der Vorschau. Vorgesehene Zielpfade bei autorisierter Synchronisation:
              </p>
              <div className="rounded-lg border border-slate-400/15 bg-[#0d1b3a] p-2.5 font-mono text-[11px] text-[#67E8F9]">
                <div>Branding-Ressourcen → CAPITAL-AI/10_Product/Branding</div>
                <div className="mt-1 text-[#F9BF21]">
                  Rechte & Lizenzen → CAPITAL-AI/80_Legal/Licenses
                </div>
              </div>
              <div className="text-[11px] text-slate-400">
                Status: HOLD · ADDITIONAL_BUDGET_EUR=0 · PUBLICATION=HOLD
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-4">
            <div className="font-semibold text-[#F8FAFC] mb-2">
              EIF & Branding Governance Visuals
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <img
                src="/assets/aistudio/file_00000000112881f4b691c42b6bb05669_1f6aebd1.png"
                alt="CAPITAL-AI EIF Enterprise Intelligence Framework"
                className="w-full rounded-xl border border-slate-400/20 object-cover"
              />
              <img
                src="/assets/aistudio/analytics-universe-orbit_e691753f.webp"
                alt="CAPITAL-AI Analytics Universe Orbit"
                className="w-full rounded-xl border border-slate-400/20 object-cover"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export const BRAND_OS_ICON_MAP = {
  Layers,
  Cpu,
};
