import {
  blueprints,
  BlueprintPreviewItem,
  BlueprintPreviewType,
  BlueprintScenarioId,
} from './blueprints';

export { blueprints };
export type { BlueprintPreviewItem, BlueprintPreviewType, BlueprintScenarioId };

export interface PolygonPreparedTransaction {
  providerStandard: 'EIP-1193';
  method: 'eth_sendTransaction';
  networkName: 'Massive Polygon PoS (Mainnet)' | 'Polygon Amoy Testnet' | 'Polygon PoS (Zielnetzwerk 137)';
  chainIdHex: string;
  chainIdDecimal: number;
  from: string | null;
  toRegistryContract: string;
  valueWeiHex: string;
  valuePolFormatted: string;
  dataHex: string;
  gasLimitHex: string;
  gasEstimateLiveHex: string | null;
  readyForWeb3Provider: boolean;
  walletConnected: boolean;
  isPolygonNetwork: boolean;
  executionGate: 'HOLD_PREPARED_ONLY';
  statusMessage: string;
  itemId: string;
  itemTitle: string;
  itemSha256: string;
}

export const POLYGON_MAINNET_HEX = '0x89';
export const POLYGON_AMOY_HEX = '0x13882';

// Placeholder-Registry-Adresse (Burn/Zero-Sink Guard bis zur freigegebenen Produktions-Treasury)
export const POLYGON_PREVIEW_REGISTRY_ADDRESS =
  '0x000000000000000000000000000000000000dEaD';

export const BLUEPRINT_MEDIA_PREVIEW_CATALOG: BlueprintPreviewItem[] = blueprints;

export function polToWeiHex(polAmount: number): string {
  const safePol = Number.isFinite(polAmount) && polAmount > 0 ? polAmount : 0;
  // Convert via milli-POL to avoid IEEE-754 precision issues
  const milliPol = BigInt(Math.round(safePol * 1000));
  const wei = milliPol * 1_000_000_000_000_000n;
  return `0x${wei.toString(16)}`;
}

export function utf8ToHex(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let hex = '0x';
  for (const b of bytes) {
    hex += b.toString(16).padStart(2, '0');
  }
  return hex;
}

export function preparePolygonTransactionPayload(params: {
  item: BlueprintPreviewItem;
  fromAddress: string | null;
  chainId: string | null;
  gasEstimateLiveHex?: string | null;
}): PolygonPreparedTransaction {
  const normalizedChain = params.chainId?.toLowerCase() ?? null;
  const isMainnet = normalizedChain === POLYGON_MAINNET_HEX;
  const isAmoy = normalizedChain === POLYGON_AMOY_HEX;
  const isPolygonNetwork = isMainnet || isAmoy;

  const targetChainHex = isAmoy ? POLYGON_AMOY_HEX : POLYGON_MAINNET_HEX;
  const chainIdDecimal = isAmoy ? 80002 : 137;
  const networkName: PolygonPreparedTransaction['networkName'] = isMainnet
    ? 'Massive Polygon PoS (Mainnet)'
    : isAmoy
      ? 'Polygon Amoy Testnet'
      : 'Polygon PoS (Zielnetzwerk 137)';

  const walletConnected = Boolean(params.fromAddress);
  const readyForWeb3Provider = walletConnected && isPolygonNetwork;

  const memo = `CAPITAL-AI|${params.item.type}|${params.item.id}|${params.item.sha256.slice(0, 16)}`;
  const dataHex = utf8ToHex(memo);
  const valueWeiHex = polToWeiHex(params.item.pricePol);

  let statusMessage = '';
  if (!walletConnected) {
    statusMessage =
      'Polygon-Transaktion vorbereitet (EIP-1193 Payload erstellt). Verbinde MetaMask, um das Signaturfenster freizuschalten (PUBLICATION=HOLD).';
  } else if (!isPolygonNetwork) {
    statusMessage =
      'Wallet verbunden, aber falsches Netzwerk aktiv. Bitte auf Massive Polygon (Chain 137) oder Amoy (80002) wechseln.';
  } else {
    statusMessage =
      'Web3-Provider für Massive Polygon vorbereitet (eth_sendTransaction-Draft & Gas-Parameter bereit · Ausführung bleibt HOLD bis Governance-Freigabe).';
  }

  return {
    providerStandard: 'EIP-1193',
    method: 'eth_sendTransaction',
    networkName,
    chainIdHex: targetChainHex,
    chainIdDecimal,
    from: params.fromAddress,
    toRegistryContract: POLYGON_PREVIEW_REGISTRY_ADDRESS,
    valueWeiHex,
    valuePolFormatted: `${params.item.pricePol} POL`,
    dataHex,
    gasLimitHex: '0x7530', // 30,000 gas ceiling for data-memo transfer preview
    gasEstimateLiveHex: params.gasEstimateLiveHex ?? null,
    readyForWeb3Provider,
    walletConnected,
    isPolygonNetwork,
    executionGate: 'HOLD_PREPARED_ONLY',
    statusMessage,
    itemId: params.item.id,
    itemTitle: params.item.title,
    itemSha256: params.item.sha256,
  };
}

export interface MarketplaceCommissionBreakdown {
  grossEur: number;
  ratePercent: 18 | 8;
  commissionEur: number;
  sellerPayoutEur: number;
  tierLabel: string;
}

/**
 * Provisionsmodell:
 * - Standard (< 250 EUR): 18 % Plattform-Provision
 * - Ab 250 EUR Verkaufswert (>= 250 EUR): 8 % Plattform-Provision
 */
export function computeMarketplaceCommission(grossEur: number): MarketplaceCommissionBreakdown {
  const safeGross = Number.isFinite(grossEur) && grossEur > 0 ? Number(grossEur.toFixed(2)) : 0;
  const ratePercent: 18 | 8 = safeGross >= 250 ? 8 : 18;
  const commissionEur = Number(((safeGross * ratePercent) / 100).toFixed(2));
  const sellerPayoutEur = Number((safeGross - commissionEur).toFixed(2));
  const tierLabel =
    ratePercent === 8
      ? 'Großauftrag ab 250 EUR (8 % Provision)'
      : 'Standard-Tarif unter 250 EUR (18 % Provision)';
  return {
    grossEur: safeGross,
    ratePercent,
    commissionEur,
    sellerPayoutEur,
    tierLabel,
  };
}
