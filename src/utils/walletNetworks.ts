export type NetworkId = 'bitcoin' | 'ethereum' | 'tron' | 'polygon';

export interface WalletNetwork {
  id: NetworkId;
  name: string;
  nativeSymbol: string;
  accent: string;
  explorerAddress: (address: string) => string;
  explorerTx: (hash: string) => string;
  receiveHint: string;
}

export const WALLET_NETWORKS: WalletNetwork[] = [
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    nativeSymbol: 'BTC',
    accent: '#F7931A',
    explorerAddress: (a) => `https://mempool.space/address/${a}`,
    explorerTx: (h) => `https://mempool.space/tx/${h}`,
    receiveHint: 'Send BTC to this native SegWit (bc1…) address.',
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    nativeSymbol: 'ETH',
    accent: '#627EEA',
    explorerAddress: (a) => `https://etherscan.io/address/${a}`,
    explorerTx: (h) => `https://etherscan.io/tx/${h}`,
    receiveHint: 'Send ETH, USDT, or USDC on Ethereum mainnet to this address.',
  },
  {
    id: 'tron',
    name: 'TRON',
    nativeSymbol: 'TRX',
    accent: '#EF0027',
    explorerAddress: (a) => `https://tronscan.org/#/address/${a}`,
    explorerTx: (h) => `https://tronscan.org/#/transaction/${h}`,
    receiveHint: 'Send TRX or USDT (TRC-20) on TRON to this address.',
  },
  {
    id: 'polygon',
    name: 'Polygon',
    nativeSymbol: 'POL',
    accent: '#8247E5',
    explorerAddress: (a) => `https://polygonscan.com/address/${a}`,
    explorerTx: (h) => `https://polygonscan.com/tx/${h}`,
    receiveHint: 'Send MATIC, USDT, or USDC on Polygon to this address.',
  },
];

export function getNetwork(id: NetworkId): WalletNetwork {
  return WALLET_NETWORKS.find((n) => n.id === id) ?? WALLET_NETWORKS[3];
}
