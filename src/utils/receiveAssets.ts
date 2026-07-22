import { NetworkId, getNetwork } from './walletNetworks';
import { ChainAddresses } from './chainAddresses';

export type ReceiveAssetId =
  | 'btc'
  | 'eth'
  | 'usdt-ethereum'
  | 'usdc-ethereum'
  | 'trx'
  | 'usdt-tron'
  | 'pol'
  | 'usdt-polygon'
  | 'usdc-polygon';

export type ChainAddressKey = keyof ChainAddresses;

export interface ReceiveAsset {
  id: ReceiveAssetId;
  networkId: NetworkId;
  symbol: string;
  label: string;
  description: string;
  addressKey: ChainAddressKey;
}

export const RECEIVE_ASSETS: ReceiveAsset[] = [
  {
    id: 'btc',
    networkId: 'bitcoin',
    symbol: 'BTC',
    label: 'Bitcoin',
    description: 'Native SegWit (bc1…)',
    addressKey: 'bitcoin',
  },
  {
    id: 'eth',
    networkId: 'ethereum',
    symbol: 'ETH',
    label: 'Ethereum',
    description: 'Native ETH on Ethereum',
    addressKey: 'evm',
  },
  {
    id: 'usdt-ethereum',
    networkId: 'ethereum',
    symbol: 'USDT',
    label: 'USDT',
    description: 'ERC-20 on Ethereum',
    addressKey: 'evm',
  },
  {
    id: 'usdc-ethereum',
    networkId: 'ethereum',
    symbol: 'USDC',
    label: 'USDC',
    description: 'ERC-20 on Ethereum',
    addressKey: 'evm',
  },
  {
    id: 'trx',
    networkId: 'tron',
    symbol: 'TRX',
    label: 'TRON',
    description: 'Native TRX on TRON',
    addressKey: 'tron',
  },
  {
    id: 'usdt-tron',
    networkId: 'tron',
    symbol: 'USDT',
    label: 'USDT',
    description: 'TRC-20 on TRON',
    addressKey: 'tron',
  },
  {
    id: 'pol',
    networkId: 'polygon',
    symbol: 'POL',
    label: 'Polygon',
    description: 'Native POL on Polygon',
    addressKey: 'evm',
  },
  {
    id: 'usdt-polygon',
    networkId: 'polygon',
    symbol: 'USDT',
    label: 'USDT',
    description: 'ERC-20 on Polygon',
    addressKey: 'evm',
  },
  {
    id: 'usdc-polygon',
    networkId: 'polygon',
    symbol: 'USDC',
    label: 'USDC',
    description: 'ERC-20 on Polygon',
    addressKey: 'evm',
  },
];

export function getReceiveAsset(id: ReceiveAssetId): ReceiveAsset {
  return RECEIVE_ASSETS.find((a) => a.id === id) ?? RECEIVE_ASSETS[7];
}

export function resolveReceiveAddress(
  asset: ReceiveAsset,
  addresses: ChainAddresses,
): string {
  return addresses[asset.addressKey] ?? '';
}

export function receiveAssetHint(asset: ReceiveAsset): string {
  const network = getNetwork(asset.networkId);
  if (asset.symbol === 'BTC') {
    return 'Only send Bitcoin (BTC) on the Bitcoin network to this address.';
  }
  if (asset.networkId === 'ethereum' && asset.symbol !== 'ETH') {
    return `Only send ${asset.symbol} as an ERC-20 token on Ethereum mainnet to this address.`;
  }
  if (asset.networkId === 'tron' && asset.symbol === 'USDT') {
    return 'Only send USDT as a TRC-20 token on TRON to this address.';
  }
  if (asset.networkId === 'polygon' && asset.symbol !== 'POL') {
    return `Only send ${asset.symbol} on Polygon to this address.`;
  }
  return network.receiveHint;
}

/** Group assets by network for sectioned UI. */
export function groupReceiveAssetsByNetwork(): Map<NetworkId, ReceiveAsset[]> {
  const grouped = new Map<NetworkId, ReceiveAsset[]>();
  for (const asset of RECEIVE_ASSETS) {
    const list = grouped.get(asset.networkId) ?? [];
    list.push(asset);
    grouped.set(asset.networkId, list);
  }
  return grouped;
}
