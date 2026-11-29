import { SectorId } from '../types/agentRace';

export interface UniverseColorSpec {
  id: string;
  sector: SectorId;
  hex: '#4ADE80' | '#60A5FA' | '#F87171' | '#F9A8D4' | '#F9BF21' | '#B794F4' | '#67E8F9';
  label: string;
  role: string;
}

export const UNIVERSE_7_COLOR_PALETTE: UniverseColorSpec[] = [
  { id: 'quality-green', sector: 'QUALITY', hex: '#4ADE80', label: 'Grün · QUALITY', role: 'Prüfungen & Benchmarks' },
  { id: 'platform-blue', sector: 'PLATFORM', hex: '#60A5FA', label: 'Blau · PLATFORM', role: 'Infrastruktur & Maps' },
  { id: 'trust-rose', sector: 'TRUST', hex: '#F87171', label: 'Rosé · TRUST', role: 'Sicherheit & Datenschutz' },
  { id: 'rag-pink', sector: 'RAG', hex: '#F9A8D4', label: 'Pink · RAG', role: 'Wissen & Spurensuche' },
  { id: 'growth-gold', sector: 'GROWTH', hex: '#F9BF21', label: 'Gold · GROWTH', role: 'Marketing & Learning Hub' },
  { id: 'market-violet', sector: 'MARKET', hex: '#B794F4', label: 'Violett · MARKET', role: 'Forschung & Intelligence' },
  { id: 'product-cyan', sector: 'PRODUCT', hex: '#67E8F9', label: 'Cyan · PRODUCT', role: 'Produkt & Raumfahrt' },
];

export interface LicensedContextBadge {
  id: string;
  title: string;
  sector: SectorId;
  accentHex: string;
  iconKey: 'rocket' | 'shield' | 'compass' | 'graduation' | 'radio' | 'database' | 'sparkles';
  assetUrl?: string;
  licenseLabel: string;
  provenanceNote: string;
}

export const LICENSED_CONTEXT_BADGES: LicensedContextBadge[] = [
  {
    id: 'badge-hero-globe',
    title: 'Hero Globe Zero',
    sector: 'PRODUCT',
    accentHex: '#67E8F9',
    iconKey: 'compass',
    assetUrl: '/assets/aistudio/21fd3146fe4b83a22c6380f3575d019ce0d8ea65f13666fa0b9be93193da6aa0_a6e3e53c.png',
    licenseLabel: 'CAPITAL-AI Markenasset (Original)',
    provenanceNote: 'SHA-256 a6e3e53c · Kanonisches Zentrum',
  },
  {
    id: 'badge-eif-governance',
    title: 'EIF Governance Seal',
    sector: 'TRUST',
    accentHex: '#F87171',
    iconKey: 'shield',
    assetUrl: '/assets/aistudio/file_00000000112881f4b691c42b6bb05669_1f6aebd1.png',
    licenseLabel: 'CAPITAL-AI Markenasset + Lucide (MIT)',
    provenanceNote: 'SHA-256 1f6aebd1 · GOVERN · BUILD · GROW · VERIFY',
  },
  {
    id: 'badge-starship-1ly',
    title: 'Raumschiff-Kurier (1 Lj)',
    sector: 'PLATFORM',
    accentHex: '#60A5FA',
    iconKey: 'rocket',
    licenseLabel: 'Eigenentwicklung Universe 7 + Lucide (MIT)',
    provenanceNote: 'Kontext-Badge für Interstellare Sternenpost',
  },
  {
    id: 'badge-enterprise-hub',
    title: 'Enterprise Learning Hub',
    sector: 'GROWTH',
    accentHex: '#F9BF21',
    iconKey: 'graduation',
    assetUrl: '/assets/aistudio/file_000000006b4881f4a7a31b48337995ee_b26e4995.png',
    licenseLabel: 'CAPITAL-AI Profile Hub Referenz (HOLD)',
    provenanceNote: '2 Wochen Probe-Bundle · Code: Schlawiner (DEMO)',
  },
  {
    id: 'badge-pippi-trace',
    title: 'Digitale Spur (Pippi)',
    sector: 'RAG',
    accentHex: '#F9A8D4',
    iconKey: 'radio',
    assetUrl: '/assets/aistudio/file_00000000c41881f4b5445ff71d6e3781_c5441b43.png',
    licenseLabel: 'CAPITAL-AI Mission Asset (Fiktiv)',
    provenanceNote: 'SHA-256 c5441b43 · Fiktive Spielmission',
  },
  {
    id: 'badge-analytics-orbit',
    title: 'Market Intelligence Orbit',
    sector: 'MARKET',
    accentHex: '#B794F4',
    iconKey: 'database',
    assetUrl: '/assets/aistudio/analytics-universe-orbit_e691753f.webp',
    licenseLabel: 'CAPITAL-AI Markenasset (WebP)',
    provenanceNote: 'SHA-256 e691753f · 7-Sektoren-Orbit',
  },
  {
    id: 'badge-race3-quality',
    title: 'RACE3 Benchmark Pass',
    sector: 'QUALITY',
    accentHex: '#4ADE80',
    iconKey: 'sparkles',
    assetUrl: '/assets/aistudio/file_000000002a6082439e9b9100ba616d28_eb2b9d33.png',
    licenseLabel: 'CAPITAL-AI Markenasset (Original)',
    provenanceNote: 'SHA-256 eb2b9d33 · Verifizierte Qualität',
  },
];

export interface FriendStarshipContact {
  id: string;
  pseudonym: string;
  sector: SectorId;
  colorHex: string;
  relayLabel: string;
  /** Synthetic coordinates for local game beacon rendering only (not real personal addresses). */
  beaconLatLng: { lat: number; lng: number };
  deepSpaceVectorNote: string;
}

export const INITIAL_FRIEND_CONTACTS: FriendStarshipContact[] = [
  {
    id: 'friend-lyra',
    pseudonym: 'Lyra-Fox',
    sector: 'RAG',
    colorHex: '#F9A8D4',
    relayLabel: 'Orbital-Beacon Alpha (Synthetisch)',
    beaconLatLng: { lat: 52.52, lng: 13.405 },
    deepSpaceVectorNote: 'Richtung Polaris · +1 Lichtjahr Deep-Space-Relais',
  },
  {
    id: 'friend-kaito',
    pseudonym: 'Kaito-Owl',
    sector: 'PRODUCT',
    colorHex: '#67E8F9',
    relayLabel: 'Orbital-Beacon Beta (Synthetisch)',
    beaconLatLng: { lat: 47.3769, lng: 8.5417 },
    deepSpaceVectorNote: 'Richtung Wega · +1 Lichtjahr Deep-Space-Relais',
  },
  {
    id: 'friend-sora',
    pseudonym: 'Sora-Dolphin',
    sector: 'PLATFORM',
    colorHex: '#60A5FA',
    relayLabel: 'Orbital-Beacon Gamma (Synthetisch)',
    beaconLatLng: { lat: 53.5511, lng: 9.9937 },
    deepSpaceVectorNote: 'Richtung Sirius-Vektor · +1 Lichtjahr Deep-Space-Relais',
  },
  {
    id: 'friend-vega',
    pseudonym: 'Vega-Raven',
    sector: 'TRUST',
    colorHex: '#F87171',
    relayLabel: 'Orbital-Beacon Delta (Synthetisch)',
    beaconLatLng: { lat: 48.1351, lng: 11.582 },
    deepSpaceVectorNote: 'Richtung Proxima-Korridor · +1 Lichtjahr Deep-Space-Relais',
  },
];

export const LIGHT_YEAR_METERS = 9.4607304725808e15; // IAU exact Julian light-year (c * 31557600 s)
export const SPEED_OF_LIGHT_MPS = 299792458;
export const ELEMENTARY_CHARGE_C = 1.602176634e-19;
export const SOLAR_MASS_KG = 1.98847e30;
export const GRAVITATIONAL_CONSTANT = 6.6743e-11;

export interface StarshipPostPhysicsResult {
  distanceMeters: number;
  lightTravelSeconds: number;
  lightTravelDays: number;
  radiationPressureForceN: number;
  freeSpacePathLossDb: number;
  receivedFluxWattPerSqM: number;
  lorentzForceOnPlasmaProtonN: number;
  plasmaDispersionDelayMs: number;
  gravitationalDeflectionArcsec: number;
}

/**
 * Computes physical forces & attenuation acting on an electronic / electromagnetic
 * spaceship post signal transmitted over 1 light-year.
 */
export function computeStarshipPostPhysics(params: {
  txPowerWatts: number;
  frequencyGHz: number;
  ismMagneticTesla: number;
  solarGrazingRadiusMeters?: number;
}): StarshipPostPhysicsResult {
  const power = Math.max(1, Math.min(1_000_000, params.txPowerWatts));
  const freqHz = Math.max(0.1, params.frequencyGHz) * 1e9;
  const bTesla = Math.max(0, params.ismMagneticTesla);
  const grazingB = params.solarGrazingRadiusMeters ?? 6.9634e8; // 1 solar radius impact parameter

  const radiationPressureForceN = power / SPEED_OF_LIGHT_MPS;
  const wavelengthMeters = SPEED_OF_LIGHT_MPS / freqHz;
  const pathLossLinear = Math.pow(
    (4 * Math.PI * LIGHT_YEAR_METERS) / wavelengthMeters,
    2
  );
  const freeSpacePathLossDb = 10 * Math.log10(pathLossLinear);

  const sphereArea = 4 * Math.PI * Math.pow(LIGHT_YEAR_METERS, 2);
  const receivedFluxWattPerSqM = power / sphereArea;

  // Lorentz force F = q * v * B on an interstellar proton moving at v = 400 km/s (solar/ISM wind)
  const ismWindSpeed = 400_000;
  const lorentzForceOnPlasmaProtonN = ELEMENTARY_CHARGE_C * ismWindSpeed * bTesla;

  // Cold-plasma dispersion delay for DM = 0.03 pc/cm^3 (~1 ly at n_e = 0.1 cm^-3)
  // Δt ≈ 4.1488e3 * DM * f_MHz^-2 (seconds) -> convert to ms
  const dmPcCm3 = 0.03066;
  const freqMhz = Math.max(100, params.frequencyGHz * 1000);
  const plasmaDispersionDelayMs = 4.1488e3 * dmPcCm3 * Math.pow(freqMhz, -2) * 1000;

  // GR gravitational deflection Δθ = 4GM / (c^2 * b) in arcseconds
  const deflectionRad =
    (4 * GRAVITATIONAL_CONSTANT * SOLAR_MASS_KG) /
    (SPEED_OF_LIGHT_MPS * SPEED_OF_LIGHT_MPS * grazingB);
  const gravitationalDeflectionArcsec = deflectionRad * (180 / Math.PI) * 3600;

  return {
    distanceMeters: LIGHT_YEAR_METERS,
    lightTravelSeconds: 31_557_600,
    lightTravelDays: 365.25,
    radiationPressureForceN,
    freeSpacePathLossDb,
    receivedFluxWattPerSqM,
    lorentzForceOnPlasmaProtonN,
    plasmaDispersionDelayMs,
    gravitationalDeflectionArcsec,
  };
}

export const ENTERPRISE_LEARNING_HUB_PROMO = {
  packageTitle: 'Enterprise Bundle mit Learning Hub Paket',
  durationLabel: '2 Wochen freier Zugang auf den Learning Hub',
  discountPercent: 100,
  promoCode: 'Schlawiner',
  governanceLabel: 'DEMO_ONLY · PUBLICATION=HOLD · ZUSATZBUDGET=0 EUR',
} as const;
