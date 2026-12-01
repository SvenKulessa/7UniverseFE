import { computeSha256Hex } from './gameSecurity';
import {
  POLYGON_AMOY_HEX,
  POLYGON_MAINNET_HEX,
  POLYGON_PREVIEW_REGISTRY_ADDRESS,
  computeMarketplaceCommission,
} from '../data/marketplaceBlueprintsData';

export type Web3WalletConnectionMode =
  | 'DISCONNECTED'
  | 'SIMULATED_POLYGON'
  | 'METAMASK_EIP1193';

export interface SimulatedWeb3WalletState {
  mode: Web3WalletConnectionMode;
  connected: boolean;
  address: string | null;
  chainIdHex: '0x89' | '0x13882';
  networkLabel: string;
  polBalance: number;
  nonce: number;
  lastConnectedAt: string | null;
}

export interface PolygonCommissionTxSplit {
  ratePercent: 18 | 8;
  tierLabel: string;
  grossEur: number;
  commissionEur: number;
  sellerPayoutEur: number;
  grossPol: number;
  commissionPol: number;
  sellerPayoutPol: number;
  gasFeePol: number;
  totalDebitPol: number;
}

export interface SimulatedPolygonPurchaseReceipt {
  txId: string;
  txHash: string;
  status:
    | 'SIMULATED_CONFIRMED_DEMO'
    | 'HOLD_WALLET_REQUIRED'
    | 'INSUFFICIENT_SIMULATED_POL';
  mode: Web3WalletConnectionMode;
  itemId: string;
  itemTitle: string;
  itemTypeLabel: string;
  itemSha256: string;
  buyerAddress: string | null;
  sellerAddress: string;
  platformTreasuryAddress: string;
  chainIdHex: string;
  networkLabel: string;
  blockNumberSimulated: number;
  nonce: number;
  split: PolygonCommissionTxSplit;
  timestamp: string;
  governanceNote: string;
}

export const SIMULATED_INITIAL_POL_BALANCE = 500;
export const SIMULATED_POLYGON_GAS_FEE_POL = 0.0018;
export const SIMULATED_PLATFORM_TREASURY_ADDRESS =
  '0x706c6174666f726d5f6361706974616c5f616907';

export function createInitialWeb3WalletState(): SimulatedWeb3WalletState {
  return {
    mode: 'DISCONNECTED',
    connected: false,
    address: null,
    chainIdHex: POLYGON_MAINNET_HEX,
    networkLabel: 'Massive Polygon PoS (Chain 137)',
    polBalance: 0,
    nonce: 0,
    lastConnectedAt: null,
  };
}

export async function connectSimulatedPolygonWallet(
  runnerSeed: string,
  targetChain: 'MAINNET' | 'AMOY' = 'MAINNET'
): Promise<SimulatedWeb3WalletState> {
  const digest = await computeSha256Hex(`u7-sim-wallet|${runnerSeed.trim() || 'runner'}`);
  const address = `0x${digest.slice(0, 40)}`;
  const chainIdHex: '0x89' | '0x13882' =
    targetChain === 'AMOY' ? POLYGON_AMOY_HEX : POLYGON_MAINNET_HEX;
  const networkLabel =
    targetChain === 'AMOY'
      ? 'Polygon Amoy Testnet (Chain 80002 · Simuliert)'
      : 'Massive Polygon PoS Mainnet (Chain 137 · Simuliert)';

  return {
    mode: 'SIMULATED_POLYGON',
    connected: true,
    address,
    chainIdHex,
    networkLabel,
    polBalance: SIMULATED_INITIAL_POL_BALANCE,
    nonce: 1,
    lastConnectedAt: new Date().toISOString(),
  };
}

export function switchSimulatedWalletNetwork(
  wallet: SimulatedWeb3WalletState,
  targetChain: 'MAINNET' | 'AMOY'
): SimulatedWeb3WalletState {
  const chainIdHex: '0x89' | '0x13882' =
    targetChain === 'AMOY' ? POLYGON_AMOY_HEX : POLYGON_MAINNET_HEX;
  const isSim = wallet.mode === 'SIMULATED_POLYGON';
  const suffix = isSim ? ' · Simuliert' : '';
  const networkLabel =
    targetChain === 'AMOY'
      ? `Polygon Amoy Testnet (Chain 80002${suffix})`
      : `Massive Polygon PoS Mainnet (Chain 137${suffix})`;

  return {
    ...wallet,
    chainIdHex,
    networkLabel,
  };
}

export function disconnectSimulatedPolygonWallet(): SimulatedWeb3WalletState {
  return createInitialWeb3WalletState();
}

/**
 * Berechnet die vollständige Provisionsaufteilung (18% unter 250 EUR / 8% ab 250 EUR)
 * sowohl für EUR als auch proportional in Polygon POL inkl. simulierter Gas-Gebühr.
 */
export function calculatePolygonCommissionSplit(
  pricePol: number,
  priceEur: number
): PolygonCommissionTxSplit {
  const eurBreakdown = computeMarketplaceCommission(priceEur);
  const grossPol = Number.isFinite(pricePol) && pricePol > 0 ? Number(pricePol.toFixed(4)) : 0;
  const commissionPol = Number(((grossPol * eurBreakdown.ratePercent) / 100).toFixed(4));
  const sellerPayoutPol = Number((grossPol - commissionPol).toFixed(4));
  const gasFeePol = SIMULATED_POLYGON_GAS_FEE_POL;
  const totalDebitPol = Number((grossPol + gasFeePol).toFixed(4));

  return {
    ratePercent: eurBreakdown.ratePercent,
    tierLabel: eurBreakdown.tierLabel,
    grossEur: eurBreakdown.grossEur,
    commissionEur: eurBreakdown.commissionEur,
    sellerPayoutEur: eurBreakdown.sellerPayoutEur,
    grossPol,
    commissionPol,
    sellerPayoutPol,
    gasFeePol,
    totalDebitPol,
  };
}

export async function executePolygonPurchaseTransaction(params: {
  wallet: SimulatedWeb3WalletState;
  item: {
    id: string;
    title: string;
    typeLabel: string;
    pricePol: number;
    priceEurPreview: number;
    sha256: string;
    sellerSeed?: string;
  };
}): Promise<{
  receipt: SimulatedPolygonPurchaseReceipt;
  nextWallet: SimulatedWeb3WalletState;
}> {
  const { wallet, item } = params;
  const nowIso = new Date().toISOString();
  const split = calculatePolygonCommissionSplit(item.pricePol, item.priceEurPreview);

  const sellerDigest = await computeSha256Hex(`u7-seller|${item.sellerSeed || item.id}`);
  const sellerAddress = `0x${sellerDigest.slice(0, 40)}`;
  const txHashSeed = await computeSha256Hex(
    `${wallet.address ?? 'no-wallet'}|${item.id}|${wallet.nonce}|${split.totalDebitPol}|${nowIso}`
  );
  const txHash = `0x${txHashSeed}`;
  const blockNumberSimulated = 64_820_000 + wallet.nonce * 7;

  if (!wallet.connected || !wallet.address) {
    return {
      receipt: {
        txId: `poly-hold-${Date.now()}`,
        txHash,
        status: 'HOLD_WALLET_REQUIRED',
        mode: wallet.mode,
        itemId: item.id,
        itemTitle: item.title,
        itemTypeLabel: item.typeLabel,
        itemSha256: item.sha256,
        buyerAddress: null,
        sellerAddress,
        platformTreasuryAddress: SIMULATED_PLATFORM_TREASURY_ADDRESS,
        chainIdHex: wallet.chainIdHex,
        networkLabel: wallet.networkLabel,
        blockNumberSimulated,
        nonce: wallet.nonce,
        split,
        timestamp: nowIso,
        governanceNote:
          'Kein Web3-Wallet verbunden. Bitte simuliertes Polygon-Wallet oder MetaMask verbinden, um die Transaktion lokal durchzuführen (PUBLICATION=HOLD).',
      },
      nextWallet: wallet,
    };
  }

  if (wallet.mode === 'SIMULATED_POLYGON' && wallet.polBalance < split.totalDebitPol) {
    return {
      receipt: {
        txId: `poly-insuff-${Date.now()}`,
        txHash,
        status: 'INSUFFICIENT_SIMULATED_POL',
        mode: wallet.mode,
        itemId: item.id,
        itemTitle: item.title,
        itemTypeLabel: item.typeLabel,
        itemSha256: item.sha256,
        buyerAddress: wallet.address,
        sellerAddress,
        platformTreasuryAddress: SIMULATED_PLATFORM_TREASURY_ADDRESS,
        chainIdHex: wallet.chainIdHex,
        networkLabel: wallet.networkLabel,
        blockNumberSimulated,
        nonce: wallet.nonce,
        split,
        timestamp: nowIso,
        governanceNote: `Simuliertes Guthaben (${wallet.polBalance.toFixed(4)} POL) reicht für ${split.totalDebitPol.toFixed(4)} POL inkl. Gas nicht aus.`,
      },
      nextWallet: wallet,
    };
  }

  const nextBalance =
    wallet.mode === 'SIMULATED_POLYGON'
      ? Number((wallet.polBalance - split.totalDebitPol).toFixed(4))
      : wallet.polBalance;

  const nextWallet: SimulatedWeb3WalletState = {
    ...wallet,
    polBalance: nextBalance,
    nonce: wallet.nonce + 1,
  };

  return {
    receipt: {
      txId: `poly-sim-${Date.now()}`,
      txHash,
      status: 'SIMULATED_CONFIRMED_DEMO',
      mode: wallet.mode,
      itemId: item.id,
      itemTitle: item.title,
      itemTypeLabel: item.typeLabel,
      itemSha256: item.sha256,
      buyerAddress: wallet.address,
      sellerAddress,
      platformTreasuryAddress:
        wallet.mode === 'METAMASK_EIP1193'
          ? POLYGON_PREVIEW_REGISTRY_ADDRESS
          : SIMULATED_PLATFORM_TREASURY_ADDRESS,
      chainIdHex: wallet.chainIdHex,
      networkLabel: wallet.networkLabel,
      blockNumberSimulated,
      nonce: wallet.nonce,
      split,
      timestamp: nowIso,
      governanceNote:
        wallet.mode === 'SIMULATED_POLYGON'
          ? `Simulierte Polygon-Transaktion mit ${split.ratePercent}% Provision abgeschlossen (DEMO_ONLY · keine echte On-Chain-Abbuchung).`
          : `MetaMask EIP-1193 Transaktion mit ${split.ratePercent}% Provisions-Split vorbereitet (PUBLICATION=HOLD · keine automatische Live-Signatur).`,
    },
    nextWallet,
  };
}
