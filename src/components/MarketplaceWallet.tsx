import React, { useEffect, useState } from 'react';
import {
  Wallet,
  CreditCard,
  Layers,
  FileImage,
  Puzzle,
  Plus,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShoppingBag,
  Copy,
  Check,
  Code2,
  Sparkles,
  UserCheck,
  Percent,
} from 'lucide-react';
import { AgentRunnerProfile, PromptDraft } from '../types/agentRace';
import { computeSha256Hex } from '../engine/gameSecurity';
import {
  blueprints,
  BlueprintPreviewItem,
  BlueprintPreviewType,
  BlueprintScenarioId,
} from '../data/blueprints';
import {
  PolygonPreparedTransaction,
  computeMarketplaceCommission,
  preparePolygonTransactionPayload,
} from '../data/marketplaceBlueprintsData';
import { FileSecurityScanReport } from '../engine/fileSecurityScanner';
import { SecureFileUploadScanner } from './SecureFileUploadScanner';
import {
  SimulatedPolygonPurchaseReceipt,
  SimulatedWeb3WalletState,
  connectSimulatedPolygonWallet,
  createInitialWeb3WalletState,
  disconnectSimulatedPolygonWallet,
  executePolygonPurchaseTransaction,
  switchSimulatedWalletNetwork,
} from '../engine/polygonWeb3Simulation';

export type MarketplaceCategory = 'ALL' | 'BLUEPRINT' | 'MEDIEN_KIT' | 'PLUGIN' | 'AGENT_PROMPT';

export interface MarketplaceListing {
  id: string;
  title: string;
  category: Exclude<MarketplaceCategory, 'ALL'>;
  author: string;
  pricePol: number;
  priceEurPreview: number;
  colors: [string, string, string]; // Strictly 3 Universe-7 colors per object
  summary: string;
  licenseNote: string;
  sha256: string;
}

const POLYGON_MAINNET_CHAIN_ID = '0x89'; // 137
const POLYGON_AMOY_CHAIN_ID = '0x13882'; // 80002

interface EthereumProvider {
  isMetaMask?: boolean;
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

function getEthereum(): EthereumProvider | undefined {
  return (window as unknown as { ethereum?: EthereumProvider }).ethereum;
}

const INITIAL_LISTINGS: MarketplaceListing[] = [
  {
    id: 'mp-bp-jamba-rag',
    title: 'Landgraph + Jamba-MoE RAG Blueprint v3',
    category: 'BLUEPRINT',
    author: 'Sven Kulessa · Architecture',
    pricePol: 45,
    priceEurPreview: 29,
    colors: ['#67E8F9', '#B794F4', '#F9BF21'],
    summary: 'Produktionsreifes Blueprint-Schema für Rust-Bridge, Valkey-8 State-Cache & W3C Edge-Worker.',
    licenseNote: 'Enterprise Blueprint · PRIVATE_DEMO / HOLD',
    sha256: '4b9c1f2e7a804d5c6e3f1a9b8d7c6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d',
  },
  {
    id: 'mp-mk-universe7-pack',
    title: 'Universe-7 Medien-Kit (1080×1080 + Hero Frames)',
    category: 'MEDIEN_KIT',
    author: 'Visual Intelligence Engine',
    pricePol: 28,
    priceEurPreview: 19,
    colors: ['#F9BF21', '#F9A8D4', '#60A5FA'],
    summary: 'Kontext-Badges, SVG-Rahmen & 7-Farben-Spektral-Templates inkl. Provenienz-Hash.',
    licenseNote: 'Medien-Kit · Original CAPITAL-AI Asset Guard',
    sha256: '9f2e1d0c8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e',
  },
  {
    id: 'mp-pl-valkey-edge',
    title: 'Massive Polygon + Valkey Edge Webhook Plugin',
    category: 'PLUGIN',
    author: 'Platform Core · TRUST',
    pricePol: 62,
    priceEurPreview: 49,
    colors: ['#4ADE80', '#60A5FA', '#F87171'],
    summary: 'Verifizierter On-Chain-Receipt-Adapter für Polygon PoS & vorbereiteter Stripe-Webhook-Guard.',
    licenseNote: 'Plugin-Modul · Deep File Protection geprüft',
    sha256: '7c3a9e1b5d2f8a4c6e0b3d7f9a1c5e3b7d9f1a3c5e7b9d1f3a5c7e9b1d3f5a7c',
  },
];

interface MarketplaceWalletProps {
  runnerName: string;
  profile: AgentRunnerProfile;
  promptDrafts: PromptDraft[];
  onOpenProfile?: () => void;
  onNotify: (text: string) => void;
}

export const MarketplaceWallet: React.FC<MarketplaceWalletProps> = ({
  runnerName,
  profile,
  promptDrafts,
  onOpenProfile,
  onNotify,
}) => {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [polBalance, setPolBalance] = useState<string | null>(null);
  const [walletStatusMsg, setWalletStatusMsg] = useState<string | null>(null);
  const [walletAvailable, setWalletAvailable] = useState<boolean>(false);

  // Logische Struktur für simulierte Web3-Wallet-Verbindungen & Polygon-Transaktionen (18% / 8%)
  const [simWallet, setSimWallet] = useState<SimulatedWeb3WalletState>(() =>
    createInitialWeb3WalletState()
  );
  const [latestPolygonReceipt, setLatestPolygonReceipt] =
    useState<SimulatedPolygonPurchaseReceipt | null>(null);
  const [polygonTxHistory, setPolygonTxHistory] = useState<
    SimulatedPolygonPurchaseReceipt[]
  >([]);
  const [pendingHoldPurchaseItem, setPendingHoldPurchaseItem] = useState<{
    id: string;
    title: string;
    typeLabel: string;
    pricePol: number;
    priceEurPreview: number;
    sha256: string;
    sellerSeed?: string;
  } | null>(null);

  const [category, setCategory] = useState<MarketplaceCategory>('ALL');
  const [paymentRail, setPaymentRail] = useState<'POLYGON' | 'STRIPE_FUTURE'>('POLYGON');
  const [listings, setListings] = useState<MarketplaceListing[]>(INITIAL_LISTINGS);
  const [checkoutReceipt, setCheckoutReceipt] = useState<string | null>(null);

  // Blueprint-Vorschau & Web3 Polygon Transaction Preparation State
  const [blueprintFilter, setBlueprintFilter] = useState<'ALL' | BlueprintPreviewType>('ALL');
  const [scenarioFilter, setScenarioFilter] = useState<'ALL' | BlueprintScenarioId>('ALL');
  const [preparedPolygonTx, setPreparedPolygonTx] =
    useState<PolygonPreparedTransaction | null>(null);
  const [preparingItemId, setPreparingItemId] = useState<string | null>(null);
  const [copiedTxPayload, setCopiedTxPayload] = useState<boolean>(false);

  // Registered Agent Prompt Direct Listing State
  const isAgentRegistered = Boolean(profile.serverRegistered || profile.localGenesisRegistered);
  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    () => promptDrafts[0]?.id ?? ''
  );
  const [promptEurPrice, setPromptEurPrice] = useState<string>('89');
  const [promptPolPrice, setPromptPolPrice] = useState<string>('110');
  const [customPromptNote, setCustomPromptNote] = useState<string>('');

  // Create Listing Form State + Pre-Upload Security Scan
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<Exclude<MarketplaceCategory, 'ALL'>>('BLUEPRINT');
  const [newPol, setNewPol] = useState('25');
  const [newEur, setNewEur] = useState('19');
  const [newSummary, setNewSummary] = useState('');
  const [scannedAttachment, setScannedAttachment] = useState<FileSecurityScanReport | null>(null);

  const refreshWalletState = async (eth: EthereumProvider, addr: string) => {
    try {
      const cid = (await eth.request({ method: 'eth_chainId' })) as string;
      setChainId(cid);
      const balHex = (await eth.request({
        method: 'eth_getBalance',
        params: [addr, 'latest'],
      })) as string;
      const wei = BigInt(balHex || '0x0');
      const polWhole = Number(wei / 1_000_000_000_000_000n) / 1000;
      setPolBalance(polWhole.toFixed(4));
    } catch {
      setPolBalance(null);
    }
  };

  useEffect(() => {
    const eth = getEthereum();
    setWalletAvailable(Boolean(eth));
    if (!eth) return;

    const handleAccounts = (accs: unknown) => {
      const list = Array.isArray(accs) ? (accs as string[]) : [];
      if (list[0]) {
        setAccount(list[0]);
        refreshWalletState(eth, list[0]);
      } else {
        setAccount(null);
        setPolBalance(null);
      }
    };

    const handleChain = (cid: unknown) => {
      if (typeof cid === 'string') {
        setChainId(cid);
        if (account) refreshWalletState(eth, account);
      }
    };

    eth.on?.('accountsChanged', handleAccounts);
    eth.on?.('chainChanged', handleChain);
    return () => {
      eth.removeListener?.('accountsChanged', handleAccounts);
      eth.removeListener?.('chainChanged', handleChain);
    };
  }, [account]);

  const handleConnectMetaMask = async () => {
    const eth = getEthereum();
    if (!eth) {
      setWalletStatusMsg(
        'Kein Browser-Wallet (MetaMask / EIP-1193) erkannt. Installiere MetaMask, um Polygon-Konten live zu verbinden.'
      );
      onNotify('MetaMask nicht erkannt – Vorschau bleibt im sicheren Read-Only-Modus.');
      return;
    }

    try {
      const accounts = (await eth.request({
        method: 'eth_requestAccounts',
      })) as string[];
      if (accounts[0]) {
        setAccount(accounts[0]);
        await refreshWalletState(eth, accounts[0]);
        setWalletStatusMsg('MetaMask verbunden. Prüfe Massive Polygon Netzwerk (Chain 137).');
        onNotify(`MetaMask verbunden: ${accounts[0].slice(0, 6)}…${accounts[0].slice(-4)}`);
      }
    } catch {
      setWalletStatusMsg('MetaMask-Verbindungsanfrage abgebrochen oder abgelehnt.');
    }
  };

  const handleConnectSimulatedWallet = async (
    targetChain: 'MAINNET' | 'AMOY' = 'MAINNET'
  ) => {
    const next = await connectSimulatedPolygonWallet(runnerName, targetChain);
    setSimWallet(next);
    setWalletStatusMsg(
      `Simuliertes Polygon-Wallet verbunden (${next.address?.slice(0, 8)}…${next.address?.slice(-6)} · ${next.polBalance.toFixed(2)} Demo-POL).`
    );
    onNotify('Simuliertes Web3-Wallet für Massive Polygon verbunden (DEMO_ONLY).');
  };

  const handleDisconnectSimulatedWallet = () => {
    setSimWallet(disconnectSimulatedPolygonWallet());
    setWalletStatusMsg('Simuliertes Web3-Wallet getrennt.');
    onNotify('Simuliertes Web3-Wallet getrennt.');
  };

  const handleSwitchPolygon = async (target: 'MAINNET' | 'AMOY') => {
    if (simWallet.connected && simWallet.mode === 'SIMULATED_POLYGON') {
      const switched = switchSimulatedWalletNetwork(simWallet, target);
      setSimWallet(switched);
      setWalletStatusMsg(`Simuliertes Wallet umgeschaltet auf: ${switched.networkLabel}.`);
      onNotify(
        `Simuliertes Netzwerk: Polygon ${target === 'MAINNET' ? 'Mainnet (137)' : 'Amoy (80002)'}`
      );
    }

    const eth = getEthereum();
    if (!eth) {
      if (!simWallet.connected) {
        setWalletStatusMsg(
          'Kein MetaMask-Provider erkannt. Nutze „Simuliertes Polygon-Wallet verbinden“ für die lokale Web3-Transaktionssimulation.'
        );
      }
      return;
    }

    const targetChainId =
      target === 'MAINNET' ? POLYGON_MAINNET_CHAIN_ID : POLYGON_AMOY_CHAIN_ID;

    try {
      await eth.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: targetChainId }],
      });
      if (account) await refreshWalletState(eth, account);
      setWalletStatusMsg(
        target === 'MAINNET'
          ? 'Verbunden mit Massive Polygon PoS Mainnet (Chain 137).'
          : 'Verbunden mit Polygon Amoy Testnet (Chain 80002).'
      );
      onNotify(`Netzwerk gewechselt: Polygon ${target === 'MAINNET' ? 'Mainnet (137)' : 'Amoy (80002)'}`);
    } catch (err: unknown) {
      const code = (err as { code?: number })?.code;
      if (code === 4902) {
        try {
          await eth.request({
            method: 'wallet_addEthereumChain',
            params: [
              target === 'MAINNET'
                ? {
                    chainId: POLYGON_MAINNET_CHAIN_ID,
                    chainName: 'Polygon Mainnet (Massive Polygon)',
                    nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
                    rpcUrls: ['https://polygon-rpc.com'],
                    blockExplorerUrls: ['https://polygonscan.com'],
                  }
                : {
                    chainId: POLYGON_AMOY_CHAIN_ID,
                    chainName: 'Polygon Amoy Testnet',
                    nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
                    rpcUrls: ['https://rpc-amoy.polygon.technology'],
                    blockExplorerUrls: ['https://amoy.polygonscan.com'],
                  },
            ],
          });
          if (account) await refreshWalletState(eth, account);
        } catch {
          setWalletStatusMsg('Polygon-Netzwerk konnte nicht zu MetaMask hinzugefügt werden.');
        }
      } else {
        setWalletStatusMsg('Netzwerkwechsel zu Polygon wurde nicht bestätigt.');
      }
    }
  };

  const handleAdoptScannedFile = (report: FileSecurityScanReport) => {
    if (report.verdict === 'BLOCKED') return;
    setScannedAttachment(report);
    if (!newTitle.trim()) {
      const baseName = report.fileName.replace(/\.[^.]+$/, '');
      setNewTitle(baseName);
    }
    if (report.extension === '.png' || report.extension === '.svg') {
      setNewCat('MEDIEN_KIT');
    } else if (report.extension === '.zip' || report.extension === '.json') {
      setNewCat('BLUEPRINT');
    }
    if (!newSummary.trim()) {
      setNewSummary(
        report.isZipArchive
          ? `Geprüftes ZIP-Paket (${report.zipEntries.length} Einträge) · SHA-256 ${report.sha256.slice(0, 12)}…`
          : `Geprüfte Datei (${report.extension}) · SHA-256 ${report.sha256.slice(0, 12)}…`
      );
    }
    onNotify(`Geprüfte Datei "${report.fileName}" in Marketplace-Entwurf übernommen.`);
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const nowIso = new Date().toISOString();
    const sha256 =
      scannedAttachment && scannedAttachment.verdict !== 'BLOCKED'
        ? scannedAttachment.sha256
        : await computeSha256Hex(`${newTitle}|${newCat}|${runnerName}|${nowIso}`);
    const colorMap: Record<Exclude<MarketplaceCategory, 'ALL'>, [string, string, string]> = {
      BLUEPRINT: ['#67E8F9', '#60A5FA', '#B794F4'],
      MEDIEN_KIT: ['#F9BF21', '#F9A8D4', '#67E8F9'],
      PLUGIN: ['#4ADE80', '#60A5FA', '#F87171'],
      AGENT_PROMPT: ['#B794F4', '#4ADE80', '#F9BF21'],
    };

    const created: MarketplaceListing = {
      id: `mp-local-${Date.now()}`,
      title: newTitle.trim(),
      category: newCat,
      author: `${runnerName} (Lokal)`,
      pricePol: Math.max(1, Number(newPol) || 10),
      priceEurPreview: Math.max(1, Number(newEur) || 9),
      colors: colorMap[newCat],
      summary:
        newSummary.trim() ||
        'Benutzererstelltes Universe-7 Angebot (lokale Marketplace-Vorschau, HOLD).',
      licenseNote: scannedAttachment
        ? `Pre-Upload Scan: ${scannedAttachment.verdict} (${scannedAttachment.fileName}) · SHA-256`
        : 'Eigenes Angebot · Deep File Protection SHA-256',
      sha256,
    };
    setListings((prev) => [created, ...prev]);
    setNewTitle('');
    setNewSummary('');
    setScannedAttachment(null);
    onNotify(`Marketplace-Angebot "${created.title}" lokal eingestellt.`);
  };

  const handlePublishRegisteredPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAgentRegistered) {
      onNotify('Bitte registriere zuerst deinen AgentRunner in Schritt 9–10 unter Mein Agent.');
      return;
    }
    const chosenDraft =
      promptDrafts.find((d) => d.id === selectedPromptId) ?? promptDrafts[0];
    if (!chosenDraft) return;

    const eurVal = Math.max(1, Number(promptEurPrice) || 49);
    const polVal = Math.max(1, Number(promptPolPrice) || 60);
    const fee = computeMarketplaceCommission(eurVal);
    const nowIso = new Date().toISOString();
    const sha256 = await computeSha256Hex(
      `${chosenDraft.id}|${profile.runnerId}|${eurVal}|${nowIso}`
    );

    const newPromptListing: MarketplaceListing = {
      id: `mp-prompt-${Date.now()}`,
      title: `Agent Prompt: ${chosenDraft.title}`,
      category: 'AGENT_PROMPT',
      author: `${profile.pseudonym} (Registriert)`,
      pricePol: polVal,
      priceEurPreview: eurVal,
      colors: ['#B794F4', '#4ADE80', '#F9BF21'],
      summary:
        customPromptNote.trim() ||
        `${chosenDraft.taskDescription} · Sektor ${chosenDraft.sector} · Format ${chosenDraft.outputFormat}`,
      licenseNote: `Provision ${fee.ratePercent}% (${fee.commissionEur.toFixed(2)} EUR) · Netto ${fee.sellerPayoutEur.toFixed(2)} EUR · HOLD`,
      sha256,
    };
    setListings((prev) => [newPromptListing, ...prev]);
    setCategory('AGENT_PROMPT');
    setCustomPromptNote('');
    onNotify(
      `Agent Prompt "${chosenDraft.title}" im Marketplace gelistet (${fee.ratePercent}% Provision).`
    );
  };

  const getEffectiveWalletForPurchase = (
    overrideAccount?: string | null,
    overrideChainId?: string | null
  ): SimulatedWeb3WalletState => {
    const liveAddr = overrideAccount ?? account;
    if (liveAddr) {
      const liveChain = overrideChainId ?? chainId;
      const isAmoy = liveChain?.toLowerCase() === POLYGON_AMOY_CHAIN_ID;
      return {
        mode: 'METAMASK_EIP1193',
        connected: true,
        address: liveAddr,
        chainIdHex: isAmoy ? POLYGON_AMOY_CHAIN_ID : POLYGON_MAINNET_CHAIN_ID,
        networkLabel: isAmoy
          ? 'Polygon Amoy Testnet (MetaMask)'
          : 'Massive Polygon PoS (MetaMask)',
        polBalance: Number(polBalance ?? 0),
        nonce: simWallet.nonce || 1,
        lastConnectedAt: new Date().toISOString(),
      };
    }
    return simWallet;
  };

  const runPolygonTransactionFlow = async (
    purchaseItem: {
      id: string;
      title: string;
      typeLabel: string;
      pricePol: number;
      priceEurPreview: number;
      sha256: string;
      sellerSeed?: string;
    },
    walletOverride?: SimulatedWeb3WalletState
  ) => {
    const walletSnapshot = walletOverride ?? getEffectiveWalletForPurchase();
    const { receipt, nextWallet } = await executePolygonPurchaseTransaction({
      wallet: walletSnapshot,
      item: purchaseItem,
    });

    if (walletSnapshot.mode === 'SIMULATED_POLYGON') {
      setSimWallet(nextWallet);
    }
    setLatestPolygonReceipt(receipt);
    if (receipt.status === 'HOLD_WALLET_REQUIRED') {
      setPendingHoldPurchaseItem(purchaseItem);
    } else {
      setPendingHoldPurchaseItem(null);
      setPolygonTxHistory((prev) => [receipt, ...prev].slice(0, 6));
    }

    setCheckoutReceipt(
      `${receipt.governanceNote} · Provision ${receipt.split.ratePercent}% (${receipt.split.commissionPol.toFixed(4)} POL / ${receipt.split.commissionEur.toFixed(2)} EUR) · Creator-Netto ${receipt.split.sellerPayoutPol.toFixed(4)} POL (${receipt.split.sellerPayoutEur.toFixed(2)} EUR).`
    );
    onNotify(
      receipt.status === 'SIMULATED_CONFIRMED_DEMO'
        ? `Polygon-Kauf simuliert: "${purchaseItem.title}" (${receipt.split.ratePercent}% Provision).`
        : receipt.governanceNote
    );
    return receipt;
  };

  const handleConnectSimAndRetryPurchase = async () => {
    const connected = await connectSimulatedPolygonWallet(runnerName, 'MAINNET');
    setSimWallet(connected);
    setWalletStatusMsg(
      `Simuliertes Polygon-Wallet verbunden (${connected.address?.slice(0, 8)}…${connected.address?.slice(-6)} · ${connected.polBalance.toFixed(2)} Demo-POL).`
    );
    if (pendingHoldPurchaseItem) {
      await runPolygonTransactionFlow(pendingHoldPurchaseItem, connected);
    }
  };

  const handlePreviewOrder = async (item: MarketplaceListing) => {
    if (paymentRail === 'POLYGON') {
      await runPolygonTransactionFlow({
        id: item.id,
        title: item.title,
        typeLabel: item.category,
        pricePol: item.pricePol,
        priceEurPreview: item.priceEurPreview,
        sha256: item.sha256,
        sellerSeed: item.author,
      });
    } else {
      const fee = computeMarketplaceCommission(item.priceEurPreview);
      setCheckoutReceipt(
        `Zukünftige Stripe-Checkout-Vorschau für "${item.title}" (${item.priceEurPreview} EUR · Provision ${fee.ratePercent}% = ${fee.commissionEur.toFixed(2)} EUR · Creator-Netto ${fee.sellerPayoutEur.toFixed(2)} EUR · PUBLICATION=HOLD / keine Live-Abbuchung).`
      );
      onNotify(`Bestellvorschau (${paymentRail}) für "${item.title}" erstellt.`);
    }
  };

  const handlePreparePolygonPurchase = async (item: BlueprintPreviewItem) => {
    setPreparingItemId(item.id);
    setCopiedTxPayload(false);

    const eth = getEthereum();
    let activeAccount = account;
    let activeChainId = chainId;
    let gasEstimateLiveHex: string | null = null;

    if (eth) {
      try {
        if (!activeAccount) {
          const accounts = (await eth.request({
            method: 'eth_requestAccounts',
          })) as string[];
          if (accounts[0]) {
            activeAccount = accounts[0];
            setAccount(accounts[0]);
            await refreshWalletState(eth, accounts[0]);
          }
        }
        const cid = (await eth.request({ method: 'eth_chainId' })) as string;
        if (typeof cid === 'string') {
          activeChainId = cid;
          setChainId(cid);
        }
      } catch {
        setWalletStatusMsg(
          'MetaMask-Freigabe abgebrochen – Polygon-Transaktionsentwurf bleibt im Offline-Modus vorbereitet.'
        );
      }
    }

    const effectiveWallet = getEffectiveWalletForPurchase(activeAccount, activeChainId);
    const effectiveFromAddress = effectiveWallet.connected ? effectiveWallet.address : null;
    const effectiveChainId = effectiveWallet.connected
      ? effectiveWallet.chainIdHex
      : activeChainId;

    const basePrepared = preparePolygonTransactionPayload({
      item,
      fromAddress: effectiveFromAddress,
      chainId: effectiveChainId,
    });

    // Safe read-only eth_estimateGas probe when MetaMask is already connected on Polygon
    if (eth && activeAccount && basePrepared.isPolygonNetwork) {
      try {
        const estimated = (await eth.request({
          method: 'eth_estimateGas',
          params: [
            {
              from: activeAccount,
              to: basePrepared.toRegistryContract,
              value: basePrepared.valueWeiHex,
              data: basePrepared.dataHex,
            },
          ],
        })) as string;
        if (typeof estimated === 'string') {
          gasEstimateLiveHex = estimated;
        }
      } catch {
        // Insufficient POL or RPC unreachable: keep deterministic gasLimitHex fallback
        gasEstimateLiveHex = null;
      }
    }

    const finalized = preparePolygonTransactionPayload({
      item,
      fromAddress: effectiveFromAddress,
      chainId: effectiveChainId,
      gasEstimateLiveHex,
    });

    setPreparedPolygonTx(finalized);
    await runPolygonTransactionFlow(
      {
        id: item.id,
        title: item.title,
        typeLabel: item.type,
        pricePol: item.pricePol,
        priceEurPreview: item.priceEurPreview,
        sha256: item.sha256,
        sellerSeed: item.sector,
      },
      effectiveWallet
    );
    setPreparingItemId(null);
  };

  const handleCopyPreparedPayload = async () => {
    if (!preparedPolygonTx) return;
    const txObject = {
      method: preparedPolygonTx.method,
      params: [
        {
          chainId: preparedPolygonTx.chainIdHex,
          from: preparedPolygonTx.from ?? '<WALLET_ADRESSE_EINSETZEN>',
          to: preparedPolygonTx.toRegistryContract,
          value: preparedPolygonTx.valueWeiHex,
          data: preparedPolygonTx.dataHex,
          gas: preparedPolygonTx.gasEstimateLiveHex ?? preparedPolygonTx.gasLimitHex,
        },
      ],
      governanceGate: preparedPolygonTx.executionGate,
      itemSha256: preparedPolygonTx.itemSha256,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(txObject, null, 2));
      setCopiedTxPayload(true);
      onNotify('Vorbereitetes Polygon EIP-1193 Payload kopiert.');
    } catch {
      setWalletStatusMsg('Zwischenablage nicht verfügbar – Payload kann manuell markiert werden.');
    }
  };

  const filteredBlueprints = blueprints.filter(
    (entry) =>
      (blueprintFilter === 'ALL' || entry.type === blueprintFilter) &&
      (scenarioFilter === 'ALL' || entry.applicationScenario === scenarioFilter)
  );

  const filteredListings = listings.filter(
    (item) => category === 'ALL' || item.category === category
  );

  const isPolygonChain =
    chainId?.toLowerCase() === POLYGON_MAINNET_CHAIN_ID ||
    chainId?.toLowerCase() === POLYGON_AMOY_CHAIN_ID;

  return (
    <div className="space-y-5">
      {/* MetaMask + Simuliertes Web3-Wallet & Massive Polygon Netzwerk Card (Max 3 Colors: #B794F4, #67E8F9, #F9BF21) */}
      <section
        aria-label="Web3 Wallet (Simuliert & MetaMask) und Massive Polygon Netzwerk Anbindung"
        className="u7-panel rounded-2xl border border-[#B794F4]/50 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F9BF21]/60 bg-[#081229]/80 text-[#F9BF21]">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                Web3-Wallet (Simuliert &amp; MetaMask) · Massive Polygon
              </h2>
              <p className="text-xs text-slate-300">
                Simulierte Wallet-Struktur (500 Demo-POL) oder EIP-1193 MetaMask für Polygon PoS (Chain 137) &amp; Amoy (80002)
              </p>
            </div>
          </div>

          <span
            className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border ${
              account && isPolygonChain
                ? 'border-[#67E8F9]/50 bg-[#67E8F9]/15 text-[#67E8F9]'
                : simWallet.connected
                  ? 'border-[#B794F4]/60 bg-[#B794F4]/15 text-[#B794F4]'
                  : 'border-[#F9BF21]/50 bg-[#F9BF21]/15 text-[#F9BF21]'
            }`}
          >
            {account
              ? isPolygonChain
                ? 'METAMASK POLYGON AKTIV'
                : `METAMASK CHAIN ${chainId || 'UNBEKANNT'}`
              : simWallet.connected
                ? `SIMULIERTES WALLET AKTIV (NONCE ${simWallet.nonce})`
                : walletAvailable
                  ? 'METAMASK / SIMULATOR BEREIT'
                  : 'NICHT VERBUNDEN (SIMULATOR BEREIT)'}
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-[#B794F4]/40 bg-[#081229]/75 p-3">
            <span className="block text-slate-400">
              Verbundene Adresse ({account ? 'MetaMask' : simWallet.connected ? 'Simuliert' : 'Offline'})
            </span>
            <span className="mt-1 block font-mono font-bold text-[#67E8F9] break-all">
              {account ?? simWallet.address ?? 'Nicht verbunden'}
            </span>
          </div>
          <div className="rounded-xl border border-[#67E8F9]/40 bg-[#081229]/75 p-3">
            <span className="block text-slate-400">Massive Polygon Netzwerk (Chain-ID)</span>
            <span className="mt-1 block font-mono font-bold text-[#B794F4]">
              {account
                ? chainId === POLYGON_MAINNET_CHAIN_ID
                  ? 'Polygon Mainnet (0x89 / 137)'
                  : chainId === POLYGON_AMOY_CHAIN_ID
                    ? 'Polygon Amoy Testnet (0x13882 / 80002)'
                    : chainId ?? '—'
                : simWallet.connected
                  ? `${simWallet.networkLabel} (${simWallet.chainIdHex})`
                  : 'Polygon PoS (0x89 / 137 bereit)'}
            </span>
          </div>
          <div className="rounded-xl border border-[#F9BF21]/40 bg-[#081229]/75 p-3">
            <span className="block text-slate-400">
              {account ? 'Live-Guthaben (POL)' : 'Simuliertes Guthaben (DEMO_ONLY)'}
            </span>
            <span className="mt-1 block font-mono font-bold text-[#F9BF21] tabular-nums">
              {account
                ? polBalance !== null
                  ? `${polBalance} POL`
                  : '—'
                : simWallet.connected
                  ? `${simWallet.polBalance.toFixed(4)} POL (Simuliert)`
                  : '0.0000 POL'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!simWallet.connected ? (
            <button
              type="button"
              onClick={() => handleConnectSimulatedWallet('MAINNET')}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#67E8F9] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#67E8F9]/90"
            >
              <Wallet className="h-4 w-4" aria-hidden="true" />
              <span>Simuliertes Polygon-Wallet verbinden (500 POL)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDisconnectSimulatedWallet}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-[#F9BF21]/60 bg-[#081229]/85 px-4 py-2 text-xs font-bold text-[#F9BF21] hover:bg-[#F9BF21]/15"
            >
              <Wallet className="h-4 w-4" aria-hidden="true" />
              <span>Simuliertes Wallet trennen</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleConnectMetaMask}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#F9BF21] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#F9BF21]/90"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            <span>{account ? 'MetaMask aktualisieren' : 'MetaMask verbinden'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchPolygon('MAINNET')}
            className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl border border-[#B794F4]/60 bg-[#081229]/80 px-3.5 py-2 text-xs font-semibold text-[#B794F4] hover:bg-[#B794F4]/15"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Massive Polygon (137) aktivieren</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchPolygon('AMOY')}
            className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl border border-[#67E8F9]/60 bg-[#081229]/80 px-3.5 py-2 text-xs font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15"
          >
            <span>Polygon Amoy (80002)</span>
          </button>

          {!walletAvailable && (
            <a
              href="https://metamask.io/download/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl border border-slate-400/30 px-3 py-2 text-xs text-slate-300 hover:border-[#67E8F9]"
            >
              <span>MetaMask installieren</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {walletStatusMsg && (
          <p role="status" className="text-xs font-medium text-[#67E8F9]">
            {walletStatusMsg}
          </p>
        )}
      </section>

      {/* Marketplace Catalog & Future Stripe + Polygon Checkout */}
      <section
        aria-label="Universe 7 Marketplace für Blueprints, Medien-Kits und Plugins"
        className="u7-panel rounded-2xl border border-[#67E8F9]/40 p-4 sm:p-5 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
              Universe 7 Marketplace · Blueprints, Medien-Kits & Plugins
            </h3>
            <p className="text-xs text-slate-300">
              Anbieten & Verkaufen über das Massive Polygon Netzwerk (POL) oder zukünftige Stripe-Anbindung (PREVIEW_ONLY · HOLD).
            </p>
          </div>

          {/* Payment Rail Selector (Strictly 3 colors: #B794F4, #4ADE80, #67E8F9) */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Zahlungsweg wählen">
            <button
              type="button"
              onClick={() => setPaymentRail('POLYGON')}
              aria-pressed={paymentRail === 'POLYGON'}
              className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                paymentRail === 'POLYGON'
                  ? 'border-[#B794F4] bg-[#B794F4]/20 text-[#B794F4]'
                  : 'border-[#67E8F9]/40 bg-[#081229]/80 text-slate-300'
              }`}
            >
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Massive Polygon (POL)</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentRail('STRIPE_FUTURE')}
              aria-pressed={paymentRail === 'STRIPE_FUTURE'}
              className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                paymentRail === 'STRIPE_FUTURE'
                  ? 'border-[#4ADE80] bg-[#4ADE80]/20 text-[#4ADE80]'
                  : 'border-[#67E8F9]/40 bg-[#081229]/80 text-slate-300'
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stripe (Zukünftig · Vorschau)</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs (each styled with 3 Universe colors) */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Marketplace Kategorien">
          {[
            { id: 'ALL', label: 'Alle Angebote', border: '#67E8F9', text: '#F9BF21', dot: '#B794F4' },
            { id: 'AGENT_PROMPT', label: 'Agent Prompts', border: '#B794F4', text: '#4ADE80', dot: '#F9BF21' },
            { id: 'BLUEPRINT', label: 'Blueprints', border: '#60A5FA', text: '#67E8F9', dot: '#B794F4' },
            { id: 'MEDIEN_KIT', label: 'Medien-Kits', border: '#F9BF21', text: '#F9A8D4', dot: '#67E8F9' },
            { id: 'PLUGIN', label: 'Plugins', border: '#4ADE80', text: '#60A5FA', dot: '#F87171' },
          ].map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id as MarketplaceCategory)}
                style={{
                  borderColor: active ? tab.text : tab.border,
                  color: active ? tab.text : '#F8FAFC',
                }}
                className={`min-h-[42px] inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-transform ${
                  active ? 'bg-[#0d1b3a]/90 scale-[1.02]' : 'bg-[#081229]/75 hover:bg-[#0d1b3a]/60'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: tab.dot }}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Product Cards (strictly 3 Universe-7 colors per object) */}
        <div className="grid gap-4 md:grid-cols-3">
          {filteredListings.map((item) => {
            const [c1, c2, c3] = item.colors;
            const fee = computeMarketplaceCommission(item.priceEurPreview);
            const Icon =
              item.category === 'BLUEPRINT'
                ? Layers
                : item.category === 'MEDIEN_KIT'
                  ? FileImage
                  : item.category === 'AGENT_PROMPT'
                    ? Sparkles
                    : Puzzle;
            return (
              <article
                key={item.id}
                style={{ borderColor: c1 }}
                className="flex flex-col justify-between rounded-2xl border bg-[#081229]/80 p-4 space-y-3 backdrop-blur-md"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold"
                      style={{ color: c2 }}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.category}</span>
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: c3 }}>
                      SHA {item.sha256.slice(0, 8)}…
                    </span>
                  </div>

                  <h4 className="font-display text-sm font-bold text-[#F8FAFC]">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>
                  <div className="text-[11px] text-slate-400">
                    Anbieter: {item.author} · {item.licenseNote}
                  </div>
                </div>

                <div className="border-t border-slate-400/15 pt-3 space-y-2.5">
                  <div className="flex items-baseline justify-between font-mono">
                    <span className="text-sm font-bold tabular-nums" style={{ color: c2 }}>
                      {item.pricePol} POL
                    </span>
                    <span className="text-xs tabular-nums" style={{ color: c3 }}>
                      ~{item.priceEurPreview} EUR
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                    Provision: {fee.ratePercent}% ({fee.commissionEur.toFixed(2)} €) · Netto: {fee.sellerPayoutEur.toFixed(2)} €
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePreviewOrder(item)}
                    aria-label={`"${item.title}" über ${paymentRail === 'POLYGON' ? 'Polygon kaufen (inkl. Provisions-Split)' : 'Stripe-Vorschau testen'}`}
                    style={{
                      borderColor: c2,
                      color: c1,
                    }}
                    className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl border bg-[#0d1b3a]/90 px-3 py-2 text-xs font-bold hover:bg-slate-800/70"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {paymentRail === 'POLYGON'
                        ? 'Kaufen (Polygon)'
                        : 'Stripe Checkout-Vorschau'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Polygon Transaktions- & Provisions-Protokoll (18% < 250 EUR / 8% >= 250 EUR) */}
        {latestPolygonReceipt && (
          <div
            role="region"
            aria-live="polite"
            aria-label="Polygon Transaktions- und Provisions-Auswertung"
            className="rounded-2xl border border-[#67E8F9]/55 bg-[#081229]/95 p-4 space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-2.5">
              <div>
                <h4 className="font-display text-sm font-bold text-[#F8FAFC]">
                  Polygon-Transaktion &amp; Provisionsmodell: {latestPolygonReceipt.itemTitle}
                </h4>
                <p className="mt-0.5 text-slate-300">{latestPolygonReceipt.governanceNote}</p>
              </div>
              <span
                className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                  latestPolygonReceipt.status === 'SIMULATED_CONFIRMED_DEMO'
                    ? 'border-[#4ADE80]/60 bg-[#4ADE80]/15 text-[#4ADE80]'
                    : 'border-[#F9BF21]/60 bg-[#F9BF21]/15 text-[#F9BF21]'
                }`}
              >
                {latestPolygonReceipt.status === 'SIMULATED_CONFIRMED_DEMO'
                  ? 'SIMULIERT BESTÄTIGT (DEMO)'
                  : latestPolygonReceipt.status === 'HOLD_WALLET_REQUIRED'
                    ? 'WALLET ERFORDERLICH'
                    : 'GUTHABEN NICHT AUSREICHEND'}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-4 font-mono text-[11px] tabular-nums">
              <div className="rounded-xl border border-slate-400/20 bg-[#0a1633] p-2.5">
                <span className="block text-slate-400">Brutto-Betrag</span>
                <span className="mt-0.5 block font-bold text-[#67E8F9]">
                  {latestPolygonReceipt.split.grossPol.toFixed(4)} POL (~{latestPolygonReceipt.split.grossEur.toFixed(2)} EUR)
                </span>
              </div>
              <div className="rounded-xl border border-[#F9BF21]/35 bg-[#0a1633] p-2.5">
                <span className="block text-slate-400">
                  Provision ({latestPolygonReceipt.split.ratePercent}%)
                </span>
                <span className="mt-0.5 block font-bold text-[#F9BF21]">
                  {latestPolygonReceipt.split.commissionPol.toFixed(4)} POL ({latestPolygonReceipt.split.commissionEur.toFixed(2)} EUR)
                </span>
              </div>
              <div className="rounded-xl border border-[#4ADE80]/35 bg-[#0a1633] p-2.5">
                <span className="block text-slate-400">
                  Creator-Netto ({100 - latestPolygonReceipt.split.ratePercent}%)
                </span>
                <span className="mt-0.5 block font-bold text-[#4ADE80]">
                  {latestPolygonReceipt.split.sellerPayoutPol.toFixed(4)} POL ({latestPolygonReceipt.split.sellerPayoutEur.toFixed(2)} EUR)
                </span>
              </div>
              <div className="rounded-xl border border-[#B794F4]/35 bg-[#0a1633] p-2.5">
                <span className="block text-slate-400">Gas &amp; Gesamtabzug</span>
                <span className="mt-0.5 block font-bold text-[#B794F4]">
                  {latestPolygonReceipt.split.totalDebitPol.toFixed(4)} POL (inkl. {latestPolygonReceipt.split.gasFeePol} Gas)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-300">
              <span>
                Staffel: <strong className="text-[#F8FAFC]">{latestPolygonReceipt.split.tierLabel}</strong>
              </span>
              <span className="break-all">
                Tx-Hash: {latestPolygonReceipt.txHash.slice(0, 18)}… · Block #{latestPolygonReceipt.blockNumberSimulated}
              </span>
            </div>

            {latestPolygonReceipt.status === 'HOLD_WALLET_REQUIRED' && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleConnectSimAndRetryPurchase}
                  className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#67E8F9] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#67E8F9]/90"
                >
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                  <span>Simuliertes Polygon-Wallet verbinden &amp; Kauf abschließen</span>
                </button>
              </div>
            )}

            {polygonTxHistory.length > 1 && (
              <div className="border-t border-slate-400/15 pt-2.5 space-y-1 font-mono text-[10px] text-slate-300 tabular-nums">
                <div className="text-[#67E8F9] font-bold">
                  Simuliertes Polygon-Transaktionsprotokoll ({polygonTxHistory.length})
                </div>
                {polygonTxHistory.slice(0, 4).map((tx) => (
                  <div key={tx.txId} className="flex flex-wrap justify-between gap-2">
                    <span className="truncate">{tx.itemTitle}</span>
                    <span>
                      -{tx.split.totalDebitPol.toFixed(4)} POL · {tx.split.ratePercent}% Provision · Nonce #{tx.nonce}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Registered Agent Prompts Direct Offer & 18% / 8% Commission Engine */}
        <div className="rounded-2xl border border-[#B794F4]/50 bg-[#081229]/85 p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
            <div className="flex items-center gap-2">
              <Percent className="h-4 w-4 text-[#F9BF21]" aria-hidden="true" />
              <div>
                <h4 className="font-display text-sm font-bold text-[#F8FAFC]">
                  Registrierte Agent Prompts direkt im Marketplace anbieten
                </h4>
                <p className="text-[11px] text-slate-300">
                  Provisionsstaffel: <strong className="text-[#F9BF21]">18 % Provision</strong> unter 250 EUR · <strong className="text-[#4ADE80]">8 % Provision</strong> ab 250 EUR Verkaufswert.
                </p>
              </div>
            </div>
            <span
              className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                isAgentRegistered
                  ? 'border-[#4ADE80]/60 bg-[#4ADE80]/15 text-[#4ADE80]'
                  : 'border-[#F9BF21]/60 bg-[#F9BF21]/15 text-[#F9BF21]'
              }`}
            >
              {isAgentRegistered ? 'REGISTRIERT (BEREIT)' : 'REGISTRIERUNG ERFORDERLICH'}
            </span>
          </div>

          {!isAgentRegistered ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F9BF21]/40 bg-[#0d1b3a] p-3">
              <span className="text-slate-200">
                Schließe die AgentRunner-Registrierung in deinem Profil (Schritt 9–10) ab, um deine Prompts direkt im Marketplace anzubieten.
              </span>
              {onOpenProfile && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#F9BF21] px-4 py-2 text-xs font-bold text-[#081229] hover:bg-[#F9BF21]/90"
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Jetzt im Profil registrieren</span>
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handlePublishRegisteredPrompt} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="mp-prompt-select" className="block text-slate-300 mb-1">
                    Gespeicherten Agent Prompt wählen
                  </label>
                  <select
                    id="mp-prompt-select"
                    value={selectedPromptId}
                    onChange={(e) => setSelectedPromptId(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border bg-[#0a1633] px-3 text-[#F8FAFC]"
                  >
                    {promptDrafts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} ({d.sector})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="mp-prompt-eur" className="block text-slate-300 mb-1">
                    Verkaufswert (EUR) — Staffel 18% / 8%
                  </label>
                  <input
                    id="mp-prompt-eur"
                    type="number"
                    min={1}
                    value={promptEurPrice}
                    onChange={(e) => setPromptEurPrice(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border bg-[#0a1633] px-3 font-mono text-[#F8FAFC]"
                  />
                </div>

                <div>
                  <label htmlFor="mp-prompt-pol" className="block text-slate-300 mb-1">
                    Polygon Preis (POL)
                  </label>
                  <input
                    id="mp-prompt-pol"
                    type="number"
                    min={1}
                    value={promptPolPrice}
                    onChange={(e) => setPromptPolPrice(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border bg-[#0a1633] px-3 font-mono text-[#F8FAFC]"
                  />
                </div>
              </div>

              {(() => {
                const liveFee = computeMarketplaceCommission(Number(promptEurPrice) || 0);
                return (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#4ADE80]/35 bg-[#0a1633] px-3.5 py-2.5 font-mono text-[11px] tabular-nums">
                    <span className="text-slate-300">{liveFee.tierLabel}</span>
                    <span className="text-[#F9BF21]">
                      Provision: {liveFee.commissionEur.toFixed(2)} EUR ({liveFee.ratePercent}%)
                    </span>
                    <span className="font-bold text-[#4ADE80]">
                      Creator-Netto: {liveFee.sellerPayoutEur.toFixed(2)} EUR
                    </span>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  aria-label="Zusätzlicher Lizenz- oder Einsatzhinweis zum Agent Prompt"
                  value={customPromptNote}
                  onChange={(e) => setCustomPromptNote(e.target.value)}
                  placeholder="Optionaler Hinweis zu Input/Output-Garantie…"
                  className="min-h-[44px] flex-1 min-w-[200px] rounded-lg border bg-[#0a1633] px-3 text-[#F8FAFC]"
                />
                <button
                  type="submit"
                  className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#4ADE80] px-4 py-2 font-bold text-[#081229] hover:bg-[#4ADE80]/90"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Agent Prompt direkt anbieten</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {checkoutReceipt && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-[#4ADE80]/50 bg-[#081229]/90 p-3 text-xs text-[#4ADE80]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{checkoutReceipt}</span>
          </div>
        )}

        {/* Future Stripe Adapter Notice + Create New Listing Form */}
        <div className="grid gap-5 lg:grid-cols-12 items-start border-t border-slate-400/15 pt-4">
          <div className="lg:col-span-5 rounded-xl border border-[#4ADE80]/40 bg-[#081229]/80 p-4 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#4ADE80]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Zukünftige Stripe- & Polygon-Anbindung</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Der Marketplace trennt Web3-Abrechnung über das Massive Polygon Netzwerk (POL,
              Chain 137) von zukünftigen Fiat-Zahlungen via Stripe (Kreditkarte / SEPA).
            </p>
            <div className="flex items-start gap-1.5 rounded-lg border border-[#F9BF21]/40 bg-[#F9BF21]/10 p-2.5 text-[11px] text-[#F9BF21]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                PUBLICATION=HOLD · Keine Live-Stripe-Keys im Client; echte Transaktionen erst nach Backend- & Legal-Freigabe.
              </span>
            </div>
          </div>

          <form
            onSubmit={handleCreateListing}
            className="lg:col-span-7 rounded-xl border border-[#F9A8D4]/40 bg-[#081229]/80 p-4 space-y-3 text-xs"
          >
            <div className="font-semibold text-[#F9A8D4]">
              Eigenes Blueprint, Medien-Kit oder Plugin anbieten (Lokal)
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="mp-new-title" className="block text-slate-300 mb-1">
                  Produkt-Titel
                </label>
                <input
                  id="mp-new-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="z. B. Universe 7 Prompt Pack"
                  className="min-h-[42px] w-full rounded-lg border bg-[#0a1633] px-3 text-[#F8FAFC]"
                />
              </div>
              <div>
                <label htmlFor="mp-new-cat" className="block text-slate-300 mb-1">
                  Kategorie
                </label>
                <select
                  id="mp-new-cat"
                  value={newCat}
                  onChange={(e) =>
                    setNewCat(e.target.value as Exclude<MarketplaceCategory, 'ALL'>)
                  }
                  className="min-h-[42px] w-full rounded-lg border bg-[#0a1633] px-3 text-[#F8FAFC]"
                >
                  <option value="BLUEPRINT">Blueprint</option>
                  <option value="MEDIEN_KIT">Medien-Kit</option>
                  <option value="PLUGIN">Plugin</option>
                  <option value="AGENT_PROMPT">Agent Prompt</option>
                </select>
              </div>
              <div>
                <label htmlFor="mp-new-pol" className="block text-slate-300 mb-1">
                  Preis in POL (Polygon)
                </label>
                <input
                  id="mp-new-pol"
                  type="number"
                  min={1}
                  value={newPol}
                  onChange={(e) => setNewPol(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border bg-[#0a1633] px-3 font-mono text-[#F8FAFC]"
                />
              </div>
              <div>
                <label htmlFor="mp-new-eur" className="block text-slate-300 mb-1">
                  Preis in EUR (Stripe-Vorschau)
                </label>
                <input
                  id="mp-new-eur"
                  type="number"
                  min={1}
                  value={newEur}
                  onChange={(e) => setNewEur(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border bg-[#0a1633] px-3 font-mono text-[#F8FAFC]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="mp-new-summary" className="block text-slate-300 mb-1">
                Beschreibung
              </label>
              <input
                id="mp-new-summary"
                type="text"
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Kurzbeschreibung zu Umfang & Lizenz…"
                className="min-h-[42px] w-full rounded-lg border bg-[#0a1633] px-3 text-[#F8FAFC]"
              />
            </div>
            <SecureFileUploadScanner
              onAcceptedFile={handleAdoptScannedFile}
              onNotify={onNotify}
            />

            {scannedAttachment && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#4ADE80]/50 bg-[#4ADE80]/10 px-3 py-2 text-[11px] text-[#4ADE80]">
                <span>
                  Angehängte geprüfte Datei: <strong>{scannedAttachment.fileName}</strong> (SHA{' '}
                  {scannedAttachment.sha256.slice(0, 12)}…)
                </span>
                <button
                  type="button"
                  onClick={() => setScannedAttachment(null)}
                  className="underline font-semibold hover:text-white"
                >
                  Entfernen
                </button>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#67E8F9] px-4 py-2 font-bold text-[#081229] hover:bg-[#67E8F9]/90"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Angebot im Marketplace veröffentlichen (Lokal)</span>
            </button>
          </form>
        </div>
      </section>

      {/* Blueprint-Vorschau Liste (lädt aus `blueprints` inkl. Szenario-Filter & Kaufen -> Web3 Polygon Prep) */}
      <section
        aria-label="Blueprint-Vorschau Liste für Blueprints und Medien-Kits"
        className="u7-panel rounded-2xl border border-[#F9BF21]/45 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
              Blueprint-Vorschau · Anwendungsszenarien &amp; Medien-Kits
            </h3>
            <p className="text-xs text-slate-300">
              Geladen aus dem Array <code className="font-mono text-[#67E8F9]">blueprints</code> (
              {blueprints.length} Szenario-Pakete). Klick auf „Kaufen“ bereitet die EIP-1193
              Polygon-Transaktion vor (PUBLICATION=HOLD).
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Blueprint-Vorschau nach Typ filtern"
          >
            {[
              {
                id: 'ALL' as const,
                label: `Alle (${blueprints.length})`,
                color: '#67E8F9',
              },
              {
                id: 'BLUEPRINT' as const,
                label: `Blueprints (${blueprints.filter((b) => b.type === 'BLUEPRINT').length})`,
                color: '#60A5FA',
              },
              {
                id: 'MEDIEN_KIT' as const,
                label: `Medien-Kits (${blueprints.filter((b) => b.type === 'MEDIEN_KIT').length})`,
                color: '#F9A8D4',
              },
            ].map((tab) => {
              const active = blueprintFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBlueprintFilter(tab.id)}
                  aria-pressed={active}
                  style={{
                    borderColor: active ? tab.color : 'rgba(148,163,184,0.3)',
                    color: active ? tab.color : '#F8FAFC',
                  }}
                  className={`min-h-[48px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active ? 'bg-[#0d1b3a]' : 'bg-[#081229]/75 hover:bg-[#0d1b3a]/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Anwendungsszenario-Filter */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Blueprint-Vorschau nach Anwendungsszenario filtern"
        >
          {[
            { id: 'ALL' as const, label: 'Alle Szenarien', color: '#F9BF21' },
            { id: 'KI_AGENT_SKILL' as const, label: 'KI-Agent-Skill', color: '#67E8F9' },
            { id: 'AGENT_AVATAR_SKIN' as const, label: 'Agent-Avatar-Skin', color: '#B794F4' },
            { id: 'WORKFLOW_TEMPLATE' as const, label: 'Workflow-Template', color: '#4ADE80' },
            { id: 'FINTECH_RAG' as const, label: 'FinTech & RAG', color: '#60A5FA' },
            { id: 'CREATOR_SOCIAL' as const, label: 'Creator & Social', color: '#F9A8D4' },
            { id: 'SECURITY_AUDIT' as const, label: 'Security Audit', color: '#F87171' },
            { id: 'OFFLINE_EDGE' as const, label: 'Offline Edge', color: '#4ADE80' },
            { id: 'ACCESSIBLE_GAME_UI' as const, label: 'Mobile WCAG UI', color: '#67E8F9' },
          ].map((sc) => {
            const active = scenarioFilter === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioFilter(sc.id)}
                aria-pressed={active}
                style={{
                  borderColor: active ? sc.color : 'rgba(148,163,184,0.28)',
                  color: active ? sc.color : '#CBD5E1',
                }}
                className={`min-h-[42px] rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  active ? 'bg-[#0d1b3a]' : 'bg-[#081229]/60 hover:bg-[#0d1b3a]/50'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>

        <ul className="space-y-3" aria-label="Blueprint-Vorschau Liste">
          {filteredBlueprints.map((item) => {
            const [c1, c2, c3] = item.colors;
            const isPrepared = preparedPolygonTx?.itemId === item.id;
            const isPreparing = preparingItemId === item.id;
            const TypeIcon = item.type === 'BLUEPRINT' ? Layers : FileImage;

            return (
              <li
                key={item.id}
                style={{ borderColor: isPrepared ? c2 : `${c1}66` }}
                className="rounded-2xl border bg-[#081229]/85 p-4 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span
                        className="inline-flex items-center gap-1.5 font-bold"
                        style={{ color: c1 }}
                      >
                        <TypeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.type === 'BLUEPRINT' ? 'BLUEPRINT' : 'MEDIEN-KIT'}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span style={{ color: c2 }} className="font-semibold">
                        Szenario: {item.scenarioLabel}
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="text-slate-300">{item.version}</span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span style={{ color: c3 }} className="tabular-nums">
                        SHA {item.sha256.slice(0, 10)}…
                      </span>
                    </div>

                    <h4 className="font-display text-base font-bold text-[#F8FAFC]">
                      {item.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-300">{item.summary}</p>
                    <p className="text-[11px] font-medium" style={{ color: c2 }}>
                      Anwendungsfokus: {item.scenarioHighlight}
                    </p>

                    <ul className="grid gap-1 sm:grid-cols-3 pt-1 text-[11px] text-slate-200">
                      {item.deliverables.map((deliv, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            style={{ color: c2 }}
                            aria-hidden="true"
                          />
                          <span>{deliv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-400/15 pt-3 lg:pt-0 lg:pl-4 min-w-[220px]">
                    {(() => {
                      const fee = computeMarketplaceCommission(item.priceEurPreview);
                      const feePol = Number(((item.pricePol * fee.ratePercent) / 100).toFixed(2));
                      return (
                        <div className="text-left lg:text-right font-mono">
                          <div className="text-base font-bold tabular-nums" style={{ color: c2 }}>
                            {item.pricePol} POL
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            ~{item.priceEurPreview} EUR · {item.governanceStatus}
                          </div>
                          <div className="text-[10px] text-slate-300 tabular-nums">
                            Provision {fee.ratePercent}% ({feePol} POL) · Netto {(item.pricePol - feePol).toFixed(2)} POL
                          </div>
                        </div>
                      );
                    })()}

                    <button
                      type="button"
                      disabled={isPreparing}
                      onClick={() => handlePreparePolygonPurchase(item)}
                      aria-label={`"${item.title}" kaufen und Polygon Web3-Transaktion vorbereiten`}
                      style={{
                        borderColor: c1,
                        backgroundColor: isPrepared ? `${c1}26` : '#0d1b3a',
                        color: c1,
                      }}
                      className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold hover:brightness-110 disabled:opacity-60 whitespace-nowrap"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isPreparing
                          ? 'Bereite Web3 vor…'
                          : isPrepared
                            ? 'Kaufen (Vorbereitet ✓)'
                            : 'Kaufen'}
                      </span>
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {preparedPolygonTx && (
          <div
            role="region"
            aria-live="polite"
            aria-label="Vorbereitete Polygon Web3-Transaktion"
            className="rounded-2xl border border-[#67E8F9]/55 bg-[#081229]/95 p-4 space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-400/15 pb-3">
              <div className="flex items-start gap-2.5">
                <Code2 className="mt-0.5 h-5 w-5 shrink-0 text-[#67E8F9]" aria-hidden="true" />
                <div>
                  <h4 className="font-display text-sm font-bold text-[#F8FAFC]">
                    Polygon Web3-Provider Vorbereitung: {preparedPolygonTx.itemTitle}
                  </h4>
                  <p className="mt-0.5 text-slate-300">{preparedPolygonTx.statusMessage}</p>
                </div>
              </div>

              <span
                className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                  preparedPolygonTx.readyForWeb3Provider
                    ? 'border-[#4ADE80]/60 bg-[#4ADE80]/15 text-[#4ADE80]'
                    : 'border-[#F9BF21]/60 bg-[#F9BF21]/15 text-[#F9BF21]'
                }`}
              >
                {preparedPolygonTx.readyForWeb3Provider
                  ? 'EIP-1193 BEREIT (HOLD)'
                  : preparedPolygonTx.walletConnected
                    ? 'CHAIN-WECHSEL NÖTIG'
                    : 'WALLET VERBINDEN'}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 font-mono text-[11px]">
              <div className="rounded-xl border border-slate-400/20 bg-[#0a1633] p-2.5">
                <span className="block text-slate-400">Ziel-Netzwerk</span>
                <span className="mt-0.5 block font-bold text-[#B794F4]">
                  {preparedPolygonTx.networkName} ({preparedPolygonTx.chainIdHex})
                </span>
              </div>
              <div className="rounded-xl border border-slate-400/20 bg-[#0a1633] p-2.5">
                <span className="block text-slate-400">Betrag (POL / Wei Hex)</span>
                <span className="mt-0.5 block font-bold text-[#F9BF21] tabular-nums">
                  {preparedPolygonTx.valuePolFormatted} ({preparedPolygonTx.valueWeiHex})
                </span>
              </div>
              <div className="rounded-xl border border-slate-400/20 bg-[#0a1633] p-2.5">
                <span className="block text-slate-400">Gas-Schätzung (EIP-1193)</span>
                <span className="mt-0.5 block font-bold text-[#67E8F9] tabular-nums">
                  {preparedPolygonTx.gasEstimateLiveHex
                    ? `${preparedPolygonTx.gasEstimateLiveHex} (Live-Estimate)`
                    : `${preparedPolygonTx.gasLimitHex} (Fallback-Limit)`}
                </span>
              </div>
            </div>

            <pre className="overflow-x-auto rounded-xl border border-slate-400/20 bg-[#050b1a] p-3 font-mono text-[11px] leading-relaxed text-[#67E8F9]">
              {JSON.stringify(
                {
                  provider: preparedPolygonTx.providerStandard,
                  method: preparedPolygonTx.method,
                  params: [
                    {
                      chainId: preparedPolygonTx.chainIdHex,
                      from: preparedPolygonTx.from ?? 'NOT_CONNECTED',
                      to: preparedPolygonTx.toRegistryContract,
                      value: preparedPolygonTx.valueWeiHex,
                      data: preparedPolygonTx.dataHex,
                      gas:
                        preparedPolygonTx.gasEstimateLiveHex ?? preparedPolygonTx.gasLimitHex,
                    },
                  ],
                  executionGate: preparedPolygonTx.executionGate,
                },
                null,
                2
              )}
            </pre>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPreparedPayload}
                className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl border border-[#67E8F9]/60 bg-[#0d1b3a] px-3.5 py-2 font-semibold text-[#67E8F9] hover:bg-[#67E8F9]/15"
              >
                {copiedTxPayload ? (
                  <Check className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{copiedTxPayload ? 'Payload kopiert' : 'EIP-1193 Payload kopieren'}</span>
              </button>

              {!preparedPolygonTx.walletConnected && (
                <>
                  <button
                    type="button"
                    onClick={handleConnectSimAndRetryPurchase}
                    className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl bg-[#67E8F9] px-4 py-2 font-bold text-[#081229] hover:bg-[#67E8F9]/90"
                  >
                    <Wallet className="h-4 w-4" aria-hidden="true" />
                    <span>Simuliertes Wallet verbinden &amp; Kaufen</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConnectMetaMask}
                    className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl bg-[#F9BF21] px-4 py-2 font-bold text-[#081229] hover:bg-[#F9BF21]/90"
                  >
                    <Wallet className="h-4 w-4" aria-hidden="true" />
                    <span>MetaMask jetzt verbinden</span>
                  </button>
                </>
              )}

              {preparedPolygonTx.walletConnected && !preparedPolygonTx.isPolygonNetwork && (
                <button
                  type="button"
                  onClick={() => handleSwitchPolygon('MAINNET')}
                  className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl border border-[#B794F4]/60 bg-[#0d1b3a] px-3.5 py-2 font-semibold text-[#B794F4] hover:bg-[#B794F4]/15"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Auf Massive Polygon (137) wechseln</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
