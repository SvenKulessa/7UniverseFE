import React, { useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  Polyline,
  Circle,
  ColorScheme,
  APILoadingStatus,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  Rocket,
  Atom,
  Gift,
  Copy,
  Check,
  Users,
  Sparkles,
  AlertTriangle,
  Compass,
  Plus,
  Send,
  Lock,
  Radio,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';
import {
  ENTERPRISE_LEARNING_HUB_PROMO,
  FriendStarshipContact,
  INITIAL_FRIEND_CONTACTS,
  LIGHT_YEAR_METERS,
  computeStarshipPostPhysics,
} from '../data/starshipQuestData';
import { computeSha256Hex } from '../engine/gameSecurity';
import { LicensedBadgesShowcase } from './LicensedBadgesShowcase';
import { StarshipRulesAndCases } from './StarshipRulesAndCases';

interface PippiStarshipMapsQuestProps {
  pippiFound: boolean;
  mapsApiKey: string;
  mapsQuotaExceeded: boolean;
  runnerName: string;
  onFocusUniverseSearch: () => void;
  onRecordEvidence?: (params: { missionId: string; note: string; hashSha256: string }) => void;
  onShareToChat?: (message: string) => void;
  onNotify: (text: string) => void;
}

type GeoPoint = { lat: number; lng: number };

const ORIGIN_BEACON: GeoPoint = { lat: 50.1109, lng: 8.6821 }; // Synthetischer Start-Beacon (Orbital Hub)

function formatSci(val: number, digits = 3): string {
  if (val === 0) return '0';
  return val.toExponential(digits).replace('.', ',');
}

interface StarshipMapSceneProps {
  origin: GeoPoint;
  selectedFriend: FriendStarshipContact;
  shipProgress: number;
  dispatchActive: boolean;
  onMoveFriendBeacon: (latLng: GeoPoint) => void;
}

const StarshipMapStatusMonitor: React.FC = () => {
  const status = useApiLoadingStatus();
  if (status === APILoadingStatus.LOADED) return null;
  return (
    <div className="mb-2 rounded-lg border border-slate-400/25 bg-[#081229]/90 px-3 py-1.5 font-mono text-[11px] text-slate-300">
      Google Maps SDK Status: {status}
    </div>
  );
};

const StarshipMapScene: React.FC<StarshipMapSceneProps> = ({
  origin,
  selectedFriend,
  shipProgress,
  dispatchActive,
  onMoveFriendBeacon,
}) => {
  const [friendMarkerRef, friendMarker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  const shipPos: GeoPoint = {
    lat: origin.lat + (selectedFriend.beaconLatLng.lat - origin.lat) * shipProgress,
    lng: origin.lng + (selectedFriend.beaconLatLng.lng - origin.lng) * shipProgress,
  };

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      colorScheme={ColorScheme.DARK}
      defaultCenter={{
        lat: (origin.lat + selectedFriend.beaconLatLng.lat) / 2,
        lng: (origin.lng + selectedFriend.beaconLatLng.lng) / 2,
      }}
      defaultZoom={5}
      gestureHandling="greedy"
      disableDefaultUI={false}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      style={{ width: '100%', height: '100%' }}
      onClick={(ev) => {
        if (ev.detail.latLng) {
          onMoveFriendBeacon(ev.detail.latLng);
          setInfoOpen(true);
        }
      }}
    >
      {/* Uplink Launch Perimeter */}
      <Circle
        center={origin}
        radius={45000}
        strokeColor="#67E8F9"
        strokeOpacity={0.75}
        strokeWeight={1.5}
        fillColor="#67E8F9"
        fillOpacity={0.12}
      />

      {/* Deep-Space Trajectory Projection Line */}
      <Polyline
        path={[origin, selectedFriend.beaconLatLng]}
        strokeColor="#F9BF21"
        strokeOpacity={0.9}
        strokeWeight={3}
        geodesic
      />

      {/* Origin Launch Hub Beacon */}
      <AdvancedMarker position={origin} title="Universe 7 Start-Beacon (Elektronische Sternenpost)">
        <Pin background="#67E8F9" borderColor="#081229" glyphColor="#081229" scale={1.1} />
      </AdvancedMarker>

      {/* Target Friend Contact Beacon with InfoWindow */}
      <AdvancedMarker
        ref={friendMarkerRef}
        position={selectedFriend.beaconLatLng}
        title={`Ziel-Kontakt: ${selectedFriend.pseudonym} (1 Lichtjahr Korridor)`}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <div
          className="flex items-center gap-1.5 rounded-full border-2 bg-[#081229]/95 px-2.5 py-1 shadow-xl"
          style={{ borderColor: selectedFriend.colorHex }}
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: selectedFriend.colorHex }}
          />
          <span className="font-mono text-[11px] font-bold text-[#F8FAFC] whitespace-nowrap">
            {selectedFriend.pseudonym}
          </span>
        </div>
      </AdvancedMarker>

      {infoOpen && friendMarker && (
        <InfoWindow
          anchor={friendMarker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-slate-900 text-xs space-y-1">
            <div className="font-bold">
              Empfänger: {selectedFriend.pseudonym} ({selectedFriend.sector})
            </div>
            <div>{selectedFriend.relayLabel}</div>
            <div className="font-mono text-[11px] text-slate-700">
              Deep-Space-Vektor: 1 Lichtjahr ({formatSci(LIGHT_YEAR_METERS, 4)} m)
            </div>
            <div className="text-[11px] text-slate-600">
              Tipp: Klicke auf die Karte, um den Beacon zu verschieben.
            </div>
          </div>
        </InfoWindow>
      )}

      {/* Animated 7-Color Starship Badge Marker */}
      <AdvancedMarker
        position={shipPos}
        title="Raumschiff-Badge (1 Lichtjahr Post)"
      >
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#F9BF21] bg-[#081229] shadow-2xl transition-transform ${
            dispatchActive ? 'scale-110' : 'scale-100'
          }`}
          style={{
            boxShadow:
              '0 0 18px rgba(103, 232, 249, 0.7), 0 0 28px rgba(249, 191, 33, 0.5)',
          }}
        >
          <Rocket className="h-5 w-5 text-[#F9BF21]" aria-hidden="true" />
        </div>
      </AdvancedMarker>
    </GoogleMap>
  );
};

export const PippiStarshipMapsQuest: React.FC<PippiStarshipMapsQuestProps> = ({
  pippiFound,
  mapsApiKey,
  mapsQuotaExceeded,
  runnerName,
  onFocusUniverseSearch,
  onRecordEvidence,
  onShareToChat,
  onNotify,
}) => {
  const [friends, setFriends] = useState<FriendStarshipContact[]>(INITIAL_FRIEND_CONTACTS);
  const [selectedFriendId, setSelectedFriendId] = useState<string>(INITIAL_FRIEND_CONTACTS[0].id);
  const [newFriendName, setNewFriendName] = useState('');

  // Starship dispatch state
  const [dispatchActive, setDispatchActive] = useState(false);
  const [shipProgress, setShipProgress] = useState(0.08);
  const [dispatchedReceipts, setDispatchedReceipts] = useState<
    Array<{ id: string; recipient: string; sha256: string; timestamp: string }>
  >([]);

  // Physics calculation state
  const [txPowerWatts, setTxPowerWatts] = useState<number>(12000);
  const [frequencyGHz, setFrequencyGHz] = useState<number>(32); // Ka-band Deep Space
  const [ismMagneticMicroG, setIsmMagneticMicroG] = useState<number>(5); // 5 microGauss = 0.5 nT

  // Interactive physics verification quiz
  const [q1Choice, setQ1Choice] = useState<string>('');
  const [q2Choice, setQ2Choice] = useState<string>('');
  const [q3Choice, setQ3Choice] = useState<string>('');
  const [physicsVerified, setPhysicsVerified] = useState(false);
  const [physicsQuizMsg, setPhysicsQuizMsg] = useState<string | null>(null);

  // Promo redemption state
  const [promoInput, setPromoInput] = useState('');
  const [promoCopied, setPromoCopied] = useState(false);
  const [promoRedeemed, setPromoRedeemed] = useState(false);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  const selectedFriend = useMemo(
    () => friends.find((f) => f.id === selectedFriendId) ?? friends[0],
    [friends, selectedFriendId]
  );

  const physics = useMemo(
    () =>
      computeStarshipPostPhysics({
        txPowerWatts,
        frequencyGHz,
        ismMagneticTesla: ismMagneticMicroG * 1e-10,
      }),
    [txPowerWatts, frequencyGHz, ismMagneticMicroG]
  );

  useEffect(() => {
    if (!dispatchActive) return;
    let progress = 0;
    const timer = window.setInterval(() => {
      progress += 0.08;
      if (progress >= 1) {
        setShipProgress(1);
        setDispatchActive(false);
        window.clearInterval(timer);
      } else {
        setShipProgress(progress);
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [dispatchActive]);

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newFriendName.trim().slice(0, 32);
    if (!cleaned) return;
    const colors = ['#4ADE80', '#60A5FA', '#F87171', '#F9A8D4', '#F9BF21', '#B794F4', '#67E8F9'];
    const colorHex = colors[friends.length % colors.length];
    const newContact: FriendStarshipContact = {
      id: `friend-${Date.now()}`,
      pseudonym: cleaned,
      sector: 'GROWTH',
      colorHex,
      relayLabel: 'Eigener Orbital-Beacon (Synthetisch)',
      beaconLatLng: {
        lat: 48.5 + (friends.length % 4) * 1.1,
        lng: 9.2 + (friends.length % 5) * 0.9,
      },
      deepSpaceVectorNote: '+1 Lichtjahr Freundes-Korridor',
    };
    setFriends((prev) => [...prev, newContact]);
    setSelectedFriendId(newContact.id);
    setNewFriendName('');
    onNotify(`${cleaned} zur lokalen Freundesliste hinzugefügt.`);
  };

  const handleMoveFriendBeacon = (latLng: GeoPoint) => {
    setFriends((prev) =>
      prev.map((f) =>
        f.id === selectedFriend.id ? { ...f, beaconLatLng: latLng } : f
      )
    );
  };

  const handleSendStarshipBadge = async () => {
    const nowIso = new Date().toISOString();
    const sha256 = await computeSha256Hex(
      `${runnerName}|${selectedFriend.pseudonym}|1LY|${physics.radiationPressureForceN}|${nowIso}`
    );
    setShipProgress(0);
    setDispatchActive(true);
    setDispatchedReceipts((prev) => [
      {
        id: `ship-${Date.now()}`,
        recipient: selectedFriend.pseudonym,
        sha256,
        timestamp: nowIso,
      },
      ...prev,
    ]);
    onNotify(
      `Raumschiff-Badge lokal an ${selectedFriend.pseudonym} (1 Lichtjahr) gestartet.`
    );
  };

  const handleVerifyPhysicsQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (q1Choice === 'rad_pressure' && q2Choice === 'neutral_dispersion' && q3Choice === 'one_year') {
      setPhysicsVerified(true);
      setPhysicsQuizMsg(
        'Physik-Analyse bestätigt: Photonen-Strahlungsdruck F = P/c, 1/r²-Freiraumdämpfung, Plasma-Dispersion (statt direkter Lorentzkraft auf neutrale Photonen) & Shapiro-Krümmung über 1 Jahr Laufzeit korrekt berechnet.'
      );
      onNotify('Physik-Berechnung (1 Lichtjahr elektronische Post) verifiziert.');
    } else {
      setPhysicsVerified(false);
      setPhysicsQuizMsg(
        'Noch nicht vollständig korrekt — prüfe Strahlungsdruck (P/c), Ladungsneutralität von Photonen im Magnetfeld sowie die Laufzeit bei c.'
      );
    }
  };

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText(ENTERPRISE_LEARNING_HUB_PROMO.promoCode);
      setPromoCopied(true);
      window.setTimeout(() => setPromoCopied(false), 1800);
      onNotify('Promo-Code "Schlawiner" in die Zwischenablage kopiert.');
    } catch {
      onNotify('Kopieren nicht verfügbar — Code lautet: Schlawiner');
    }
  };

  const handleRedeemPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toLowerCase() === ENTERPRISE_LEARNING_HUB_PROMO.promoCode.toLowerCase()) {
      setPromoRedeemed(true);
      setPromoMsg(
        'Enterprise Bundle mit Learning Hub Paket lokal freigeschaltet: 2 Wochen freier Zugang (100 % Rabatt · DEMO_ONLY, 0 EUR Zusatzbudget).'
      );
      onNotify('Promo-Code "Schlawiner" im lokalen Demo-Modus aktiviert.');
    } else {
      setPromoMsg('Ungültiger Code. Tipp: Der freigeschaltete Code lautet "Schlawiner".');
    }
  };

  // Pre-discovery view: Starship Rules & Detective Niche Cases remain fully playable & accessible!
  if (!pippiFound) {
    return (
      <div className="space-y-5">
        <StarshipRulesAndCases
          runnerName={runnerName}
          onRecordEvidence={onRecordEvidence}
          onShareToChat={onShareToChat}
          onNotify={onNotify}
        />

        <section
          aria-label="Versteckte Pippi-Spur & Sternenpost-Quest"
          className="u7-panel u7-glass overflow-hidden rounded-2xl border border-[#F9BF21]/45"
        >
          <div className="h-1.5 w-full u7-spectrum-bar" aria-hidden="true" />
          <div className="p-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F9A8D4]/45 bg-[#081229]">
              <Lock className="h-7 w-7 text-[#F9A8D4]" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
              Geheimes Deep-Space Signal noch unentdeckt (Live Maps & 1-Lj-Post)
            </h2>
            <p className="mx-auto max-w-xl text-sm text-slate-300">
              Im Universe-7-Spielfeld ist das getarnte Pippi-Avatar-Bild nahezu unsichtbar verborgen.
              Sobald du es im Spielfeld findest und anklickst, schaltest du zusätzlich den
              Live-Google-Maps-Versand des Raumschiff-Badges (1 Lichtjahr), die Physik-Berechnung
              und den Learning-Hub-Promo-Code frei.
            </p>
            <div className="mx-auto max-w-md rounded-xl border border-[#67E8F9]/30 bg-[#081229] p-3 text-xs text-slate-300">
              Such-Hinweis: Scanne den äußeren Deep-Space-Quadranten unten rechts auf der
              Universe-7-Karte (oder nutze Tab-Navigation zum getarnten Signal).
            </div>
            <button
              type="button"
              onClick={onFocusUniverseSearch}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#F9BF21] px-5 py-2.5 text-xs font-bold text-[#081229] hover:bg-[#F9BF21]/90"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Zurück zum Universe-Spielfeld (Signal suchen)</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <StarshipRulesAndCases
        runnerName={runnerName}
        onRecordEvidence={onRecordEvidence}
        onShareToChat={onShareToChat}
        onNotify={onNotify}
      />

      {/* 1. Pippi Discovery Confirmation & Hints to Next Task */}
      <section
        aria-label="Pippi entdeckt – Hinweise zur nächsten Aufgabe"
        className="u7-panel u7-glass overflow-hidden rounded-2xl border border-[#F9A8D4]/50"
      >
        <div className="h-1.5 w-full u7-spectrum-bar" aria-hidden="true" />
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-slate-400/15 pb-4">
            <img
              src="/assets/aistudio/file_00000000c41881f4b5445ff71d6e3781_c5441b43.png"
              alt="Entdeckter Universe 7 Pippi-Avatar (Fiktive Spielmission)"
              className="h-24 w-24 shrink-0 rounded-2xl border-2 border-[#F9BF21] object-cover shadow-lg"
            />
            <div className="flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#4ADE80]">
                  SIGNAL ENTDECKT · #Agentrunner
                </span>
                <span className="font-mono text-[11px] text-[#F9BF21]">
                  Fiktive Spielmission – keine reale Vermisstenmeldung.
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                Glückwunsch, {runnerName}! Du hast das getarnte Pippi-Signal im Deep Space gefunden.
              </h2>
              <p className="text-xs text-slate-300">
                Nächste Aufgabe freigeschaltet: Sende ein 7-Universe-Raumschiff-Badge über Live
                Maps an einen Kontakt aus deiner Freundesliste auf 1 Lichtjahr Distanz, berechne
                die physikalischen Kräfte auf diese elektronische Post und löse deinen Learning-Hub
                Enterprise-Bonus ein.
              </p>
            </div>
          </div>

          {/* 4 Actionable Hints for the Next Task */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {[
              {
                step: 'Hinweis 1 · Freundesliste',
                color: '#F9A8D4',
                text: 'Wähle einen Kontakt aus der Freundesliste oder klicke direkt auf die Live-Karte, um das Ziel-Relais zu platzieren.',
              },
              {
                step: 'Hinweis 2 · 1 Lichtjahr Post',
                color: '#67E8F9',
                text: 'Starte das Raumschiff-Badge über den Deep-Space-Vektor (9,4607 × 10¹⁵ m).',
              },
              {
                step: 'Hinweis 3 · Physik-Check',
                color: '#60A5FA',
                text: 'Analysiere Strahlungsdruck F = P/c, 1/r²-Dämpfung, Lorentz-Kraft im Plasma & Gravitationskrümmung.',
              },
              {
                step: 'Hinweis 4 · Enterprise Bundle',
                color: '#F9BF21',
                text: 'Sichere dir 2 Wochen Learning Hub (100 % Rabatt) mit dem Code "Schlawiner".',
              },
            ].map((h) => (
              <div
                key={h.step}
                className="rounded-xl border border-slate-400/20 bg-[#081229]/90 p-3 space-y-1"
              >
                <div className="font-mono text-[11px] font-bold" style={{ color: h.color }}>
                  {h.step}
                </div>
                <p className="text-slate-300 leading-relaxed">{h.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Live Google Maps Integration + Freundesliste + Starship Badge Dispatch */}
      <section
        aria-label="Live Google Maps – Raumschiff-Badge an Freundesliste senden (1 Lichtjahr)"
        className="u7-panel rounded-2xl border border-[#60A5FA]/35 bg-[#0a1633]/90 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 pb-3">
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-[#67E8F9]" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                Live Maps Raumschiff-Versand · 1 Lichtjahr Deep-Space-Korridor
              </h3>
              <p className="text-xs text-slate-400">
                Synthetische Relais-Koordinaten auf Live-Karte · Klicke auf die Karte, um den Beacon zu versetzen.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-[#F9BF21] tabular-nums">
            Distanz: 1,00 Lj ({formatSci(LIGHT_YEAR_METERS, 4)} m)
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-12 items-start">
          {/* Freundesliste Sidebar */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                  <Users className="h-4 w-4 text-[#F9A8D4]" aria-hidden="true" />
                  Freundesliste (Synthetische Relais)
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {friends.length} Kontakte
                </span>
              </div>

              <div className="space-y-1.5" role="radiogroup" aria-label="Kontakt aus Freundesliste wählen">
                {friends.map((friend) => {
                  const active = friend.id === selectedFriend.id;
                  return (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => setSelectedFriendId(friend.id)}
                      aria-pressed={active}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs min-h-[44px] transition-colors ${
                        active
                          ? 'border-[#67E8F9] bg-[#0d1b3a] text-[#F8FAFC]'
                          : 'border-slate-400/20 bg-[#0a1633] text-slate-300 hover:border-slate-300/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: friend.colorHex }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{friend.pseudonym}</span>
                        </div>
                        <div className="truncate font-mono text-[10px] text-slate-400">
                          {friend.beaconLatLng.lat.toFixed(2)}°, {friend.beaconLatLng.lng.toFixed(2)}° · {friend.sector}
                        </div>
                      </div>
                      <Radio
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active ? 'text-[#67E8F9]' : 'text-slate-600'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleAddFriend} className="flex gap-1.5 pt-1">
                <label htmlFor="add-friend-input" className="sr-only">
                  Neuen Freund zur Freundesliste hinzufügen
                </label>
                <input
                  id="add-friend-input"
                  type="text"
                  value={newFriendName}
                  onChange={(e) => setNewFriendName(e.target.value)}
                  placeholder="Freundes-Pseudonym…"
                  className="min-h-[40px] flex-1 rounded-lg border border-slate-400/25 bg-[#0a1633] px-2.5 text-xs text-[#F8FAFC] placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  aria-label="Freund hinzufügen"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#67E8F9]/40 bg-[#0d1b3a] text-[#67E8F9] hover:bg-[#67E8F9]/15"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            <button
              type="button"
              onClick={handleSendStarshipBadge}
              disabled={dispatchActive}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F9BF21] px-4 py-2.5 text-xs font-bold text-[#081229] hover:bg-[#F9BF21]/90 disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {dispatchActive
                  ? `Raumschiff-Badge im Flug (${Math.round(shipProgress * 100)} %)…`
                  : `Raumschiff-Badge an ${selectedFriend.pseudonym} senden (1 Lj)`}
              </span>
            </button>

            {dispatchedReceipts.length > 0 && (
              <div className="rounded-xl border border-[#4ADE80]/35 bg-[#081229] p-3 text-[11px] space-y-1.5">
                <div className="font-mono font-bold text-[#4ADE80]">
                  Letzter Raumschiff-Versand (DEMO_ONLY)
                </div>
                <div className="text-slate-200">
                  An: <span className="font-semibold">{dispatchedReceipts[0].recipient}</span> · Vektor: 1 Lichtjahr
                </div>
                <div className="truncate font-mono text-[10px] text-slate-400">
                  SHA-256: {dispatchedReceipts[0].sha256}
                </div>
              </div>
            )}
          </div>

          {/* Live Google Maps Viewport */}
          <div className="lg:col-span-8">
            {mapsQuotaExceeded ? (
              <div className="flex h-[380px] flex-col items-center justify-center rounded-xl border border-amber-400/40 bg-[#081229] p-6 text-center text-xs space-y-2">
                <AlertTriangle className="h-8 w-8 text-amber-400" aria-hidden="true" />
                <div className="font-semibold text-amber-200">
                  Google Maps Demo-Key Kontingent erreicht
                </div>
                <p className="max-w-md text-slate-300">
                  Die Live-Kartenansicht wurde vorübergehend pausiert. Freundesliste, Physik-Rechner
                  und Promo-Code bleiben lokal bedienbar.
                </p>
              </div>
            ) : !mapsApiKey ? (
              <div className="flex h-[380px] flex-col items-center justify-center rounded-xl border border-[#60A5FA]/35 bg-[#081229] p-6 text-center text-xs space-y-2.5">
                <Compass className="h-8 w-8 text-[#60A5FA]" aria-hidden="true" />
                <div className="font-semibold text-[#F8FAFC]">
                  Live Google Maps bereit · Warte auf Server-Neustart / API-Key-Injection
                </div>
                <p className="max-w-md text-slate-300">
                  Kein Browser-Key im aktuellen Request erkannt (`VITE_GOOGLE_MAPS_API_KEY`). Sobald
                  die Vorschau mit dem provisionierten Maps Demo-Key neu geladen wird, rendert hier
                  die interaktive Live-Karte mit Raumschiff-Marker.
                </p>
                <div className="rounded-lg border border-slate-400/20 bg-[#0d1b3a] px-3 py-2 font-mono text-[11px] text-[#67E8F9]">
                  Start ({ORIGIN_BEACON.lat.toFixed(2)}, {ORIGIN_BEACON.lng.toFixed(2)}) →{' '}
                  {selectedFriend.pseudonym} ({selectedFriend.beaconLatLng.lat.toFixed(2)},{' '}
                  {selectedFriend.beaconLatLng.lng.toFixed(2)}) · 1 Lj
                </div>
              </div>
            ) : (
              <div>
                <APIProvider
                  apiKey={mapsApiKey}
                  libraries={['marker']}
                  language="de"
                  region="DE"
                >
                  <StarshipMapStatusMonitor />
                  <div className="h-[380px] sm:h-[420px] w-full overflow-hidden rounded-xl border border-slate-400/25">
                    <StarshipMapScene
                      origin={ORIGIN_BEACON}
                      selectedFriend={selectedFriend}
                      shipProgress={shipProgress}
                      dispatchActive={dispatchActive}
                      onMoveFriendBeacon={handleMoveFriendBeacon}
                    />
                  </div>
                </APIProvider>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Physics Calculation Challenge: Forces on Electronic Post over 1 Light-Year */}
      <section
        aria-label="Physik-Berechnung: Kräfte auf elektronische Post über 1 Lichtjahr"
        className="u7-panel rounded-2xl border border-[#B794F4]/35 bg-[#0a1633]/90 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/15 pb-3">
          <div className="flex items-center gap-2">
            <Atom className="h-5 w-5 text-[#B794F4]" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                Physik-Labor: Welche Kräfte wirken auf die elektronische Post über 1 Lichtjahr?
              </h3>
              <p className="text-xs text-slate-400">
                Reale relativistische & elektromagnetische Berechnung für r = 9,46073 × 10¹⁵ m
              </p>
            </div>
          </div>
          {physicsVerified && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#4ADE80]/40 bg-[#4ADE80]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#4ADE80]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              VERIFIZIERT
            </span>
          )}
        </div>

        {/* Adjustable Physical Parameters */}
        <div className="grid gap-4 sm:grid-cols-3 text-xs">
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3">
            <label htmlFor="phys-power" className="block font-medium text-slate-300">
              Sendeleistung P: <span className="font-mono text-[#67E8F9]">{txPowerWatts.toLocaleString('de-DE')} W</span>
            </label>
            <input
              id="phys-power"
              type="range"
              min={100}
              max={100000}
              step={100}
              value={txPowerWatts}
              onChange={(e) => setTxPowerWatts(Number(e.target.value))}
              className="mt-2 w-full accent-[#67E8F9]"
            />
          </div>
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3">
            <label htmlFor="phys-freq" className="block font-medium text-slate-300">
              Trägerfrequenz f: <span className="font-mono text-[#F9BF21]">{frequencyGHz} GHz</span>
            </label>
            <input
              id="phys-freq"
              type="range"
              min={1}
              max={100}
              step={1}
              value={frequencyGHz}
              onChange={(e) => setFrequencyGHz(Number(e.target.value))}
              className="mt-2 w-full accent-[#F9BF21]"
            />
          </div>
          <div className="rounded-xl border border-slate-400/20 bg-[#081229] p-3">
            <label htmlFor="phys-b" className="block font-medium text-slate-300">
              Interstellares B-Feld: <span className="font-mono text-[#B794F4]">{ismMagneticMicroG} µG</span>
            </label>
            <input
              id="phys-b"
              type="range"
              min={1}
              max={30}
              step={1}
              value={ismMagneticMicroG}
              onChange={(e) => setIsmMagneticMicroG(Number(e.target.value))}
              className="mt-2 w-full accent-[#B794F4]"
            />
          </div>
        </div>

        {/* Live Computed Physical Forces Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="rounded-xl border border-[#67E8F9]/30 bg-[#081229] p-3 space-y-1">
            <div className="font-mono text-[11px] font-bold text-[#67E8F9]">
              1. Strahlungsdruckkraft (F = P / c)
            </div>
            <div className="font-mono text-base font-bold text-[#F8FAFC] tabular-nums">
              {formatSci(physics.radiationPressureForceN, 3)} N
            </div>
            <p className="text-[11px] text-slate-400">
              Photonen-Rückstoß am Sender & Lichtdruck am Ziel (verdoppelt bei Reflexion).
            </p>
          </div>

          <div className="rounded-xl border border-[#F87171]/30 bg-[#081229] p-3 space-y-1">
            <div className="font-mono text-[11px] font-bold text-[#F87171]">
              2. 1/r²-Dämpfung (FSPL)
            </div>
            <div className="font-mono text-base font-bold text-[#F8FAFC] tabular-nums">
              {physics.freeSpacePathLossDb.toFixed(1)} dB
            </div>
            <p className="text-[11px] text-slate-400">
              Flussdichte sinkt auf {formatSci(physics.receivedFluxWattPerSqM, 2)} W/m².
            </p>
          </div>

          <div className="rounded-xl border border-[#B794F4]/30 bg-[#081229] p-3 space-y-1">
            <div className="font-mono text-[11px] font-bold text-[#B794F4]">
              3. Lorentz-Kraft & ISM-Plasma
            </div>
            <div className="font-mono text-base font-bold text-[#F8FAFC] tabular-nums">
              {formatSci(physics.lorentzForceOnPlasmaProtonN, 3)} N
            </div>
            <p className="text-[11px] text-slate-400">
              Wirkt auf Plasma-Protonen (q ≠ 0); Photonen sind neutral (Dispersion {physics.plasmaDispersionDelayMs.toFixed(3)} ms).
            </p>
          </div>

          <div className="rounded-xl border border-[#4ADE80]/30 bg-[#081229] p-3 space-y-1">
            <div className="font-mono text-[11px] font-bold text-[#4ADE80]">
              4. Gravitation & Laufzeit (c)
            </div>
            <div className="font-mono text-base font-bold text-[#F8FAFC] tabular-nums">
              1,00 a · {physics.gravitationalDeflectionArcsec.toFixed(2)}″
            </div>
            <p className="text-[11px] text-slate-400">
              Signallaufzeit 365,25 Tage; Gravitationslinsen-Ablenkung nahe einer Sonnenmasse.
            </p>
          </div>
        </div>

        {/* Interactive Physics Verification Check */}
        <form
          onSubmit={handleVerifyPhysicsQuiz}
          className="rounded-xl border border-slate-400/20 bg-[#081229] p-4 space-y-3 text-xs"
        >
          <div className="font-semibold text-[#F8FAFC]">
            Aufgaben-Check: Bestätige die korrekten physikalischen Zusammenhänge
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <label htmlFor="q1-select" className="block font-medium text-slate-300 mb-1">
                1. Welche Kraft entsteht direkt durch Photonen-Impuls beim Senden?
              </label>
              <select
                id="q1-select"
                value={q1Choice}
                onChange={(e) => setQ1Choice(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-400/25 bg-[#0a1633] px-2.5 text-[#F8FAFC]"
              >
                <option value="">Antwort wählen…</option>
                <option value="rad_pressure">Strahlungsdruckkraft F = P / c</option>
                <option value="friction">Aerodynamischer Luftwiderstand im Vakuum</option>
                <option value="coriolis">Starke Kernkraft über 1 Lichtjahr</option>
              </select>
            </div>

            <div>
              <label htmlFor="q2-select" className="block font-medium text-slate-300 mb-1">
                2. Wie wirkt ein interstellares Magnetfeld auf elektronische EM-Post?
              </label>
              <select
                id="q2-select"
                value={q2Choice}
                onChange={(e) => setQ2Choice(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-400/25 bg-[#0a1633] px-2.5 text-[#F8FAFC]"
              >
                <option value="">Antwort wählen…</option>
                <option value="direct_bend">Photonen werden wie Elektronen direkt durch F=qvB abgelenkt</option>
                <option value="neutral_dispersion">
                  Photonen (q=0) sind lorentz-neutral; Plasma-Elektronen bewirken Dispersion & Faraday-Drehung
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="q3-select" className="block font-medium text-slate-300 mb-1">
                3. Minimale Kausal-Laufzeit der elektronischen Post über 1 Lichtjahr?
              </label>
              <select
                id="q3-select"
                value={q3Choice}
                onChange={(e) => setQ3Choice(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-400/25 bg-[#0a1633] px-2.5 text-[#F8FAFC]"
              >
                <option value="">Antwort wählen…</option>
                <option value="instant">Sofortig durch Verschränkung</option>
                <option value="one_year">Exakt 1 Julianisches Jahr (31.557.600 s) bei c</option>
                <option value="one_day">24 Stunden</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#B794F4] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#B794F4]/90"
            >
              Physik-Aufgabe auswerten
            </button>
            {physicsQuizMsg && (
              <span
                role="status"
                className={`text-xs font-medium ${
                  physicsVerified ? 'text-[#4ADE80]' : 'text-[#F9BF21]'
                }`}
              >
                {physicsQuizMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* 4. Reward Card: Enterprise Bundle mit Learning Hub Paket (2 Wochen frei · 100 % Rabatt · Schlawiner) */}
      <section
        aria-label="Freigeschalteter Promo-Code: Enterprise Bundle mit Learning Hub Paket"
        className="u7-panel overflow-hidden rounded-2xl border border-[#F9BF21]/55 bg-gradient-to-br from-[#0d1b3a] via-[#0a1633] to-[#1a1033] shadow-2xl"
      >
        <div className="h-1.5 w-full u7-spectrum-bar" aria-hidden="true" />
        <div className="p-4 sm:p-5 grid gap-5 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F9BF21]/45 bg-[#F9BF21]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#F9BF21]">
                <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                100 % RABATT · FINDER-BELOHNUNG
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {ENTERPRISE_LEARNING_HUB_PROMO.governanceLabel}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#F9BF21]/50 bg-[#081229] text-[#F9BF21]">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                  {ENTERPRISE_LEARNING_HUB_PROMO.packageTitle}
                </h3>
                <p className="text-sm font-medium text-[#67E8F9]">
                  {ENTERPRISE_LEARNING_HUB_PROMO.durationLabel} (100 % Rabatt)
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Als Finder des getarnten Pippi-Signals erhältst du den exklusiven Promo-Code für das
              Enterprise Bundle inklusive 2 Wochen freiem Zugang zum CAPITAL-AI Learning Hub
              (lokale Vorschau-Einlösung ohne Zahlungspflicht, Budget = 0 EUR).
            </p>
          </div>

          <div className="lg:col-span-5 space-y-3 rounded-xl border border-[#F9BF21]/35 bg-[#081229]/95 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-slate-400">Dein Promo-Code</div>
                <div className="font-mono text-2xl font-extrabold tracking-wider text-[#F9BF21]">
                  {ENTERPRISE_LEARNING_HUB_PROMO.promoCode}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyPromo}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#67E8F9]/50 bg-[#0d1b3a] px-3.5 py-2 text-xs font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15"
              >
                {promoCopied ? (
                  <>
                    <Check className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                    <span>Kopiert</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Code kopieren</span>
                  </>
                )}
              </button>
            </div>

            <form onSubmit={handleRedeemPromo} className="space-y-2 border-t border-slate-400/15 pt-3">
              <label htmlFor="promo-redeem-input" className="block text-xs font-medium text-slate-300">
                Promo-Code lokal prüfen & Bundle aktivieren
              </label>
              <div className="flex gap-2">
                <input
                  id="promo-redeem-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Schlawiner"
                  className="min-h-[44px] flex-1 rounded-lg border border-slate-400/30 bg-[#0a1633] px-3 font-mono text-sm text-[#F8FAFC]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-lg bg-[#4ADE80] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#4ADE80]/90 whitespace-nowrap"
                >
                  Einlösen
                </button>
              </div>
              {promoMsg && (
                <div
                  role="status"
                  className={`flex items-start gap-1.5 text-xs ${
                    promoRedeemed ? 'text-[#4ADE80]' : 'text-[#F9BF21]'
                  }`}
                >
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{promoMsg}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* 5. Context-Related Licensed Assets, Badges & All 7 Universe Colors */}
      <LicensedBadgesShowcase />
    </div>
  );
};
