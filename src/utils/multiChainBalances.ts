import { ethers } from 'ethers';
import { ChainAddresses } from './chainAddresses';
import { NetworkId, getNetwork } from './walletNetworks';
import { getPolygonProvider, CASE_STUDY_TOKENS, CaseStudyTokenKey } from './caseStudyCrypto';

const ERC20_ABI = [
  'function balanceOf(address account) external view returns (uint256)',
  'function decimals() external view returns (uint8)',
];

const ETH_RPC =
  process.env.REACT_APP_ETHEREUM_RPC_URL || 'https://ethereum-rpc.publicnode.com';

const ETH_USDT = '0xdAC17F958D2ee523a2206206994597C13D831ec7';
const ETH_USDC = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const TRON_USDT = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';

let ethProvider: ethers.JsonRpcProvider | null = null;

export interface AssetBalance {
  id: string;
  networkId: NetworkId;
  networkName: string;
  symbol: string;
  name: string;
  balance: string;
  balanceUsdApprox: string;
  sendEnabled: boolean;
}

export interface MultiChainSnapshot {
  assets: AssetBalance[];
  totalUsdApprox: number;
  addresses: ChainAddresses;
}

function getEthProvider(): ethers.JsonRpcProvider {
  if (!ethProvider) {
    ethProvider = new ethers.JsonRpcProvider(ETH_RPC, 1, { staticNetwork: true });
  }
  return ethProvider;
}

function formatAmount(value: number, maxDecimals = 6): string {
  if (!Number.isFinite(value) || value === 0) return '0.00';
  if (value >= 1) return value.toFixed(2);
  if (value >= 0.01) return value.toFixed(4);
  return value.toFixed(maxDecimals);
}

async function fetchUsdPrices(): Promise<Record<string, number>> {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,matic-network,tron&vs_currencies=usd',
    );
    if (!res.ok) throw new Error('price fetch failed');
    const data = (await res.json()) as Record<string, { usd?: number }>;
    return {
      BTC: data.bitcoin?.usd ?? 0,
      ETH: data.ethereum?.usd ?? 0,
      POL: data['matic-network']?.usd ?? 0,
      MATIC: data['matic-network']?.usd ?? 0,
      TRX: data.tron?.usd ?? 0,
      USDT: 1,
      USDC: 1,
    };
  } catch {
    return { BTC: 0, ETH: 0, POL: 0, MATIC: 0, TRX: 0, USDT: 1, USDC: 1 };
  }
}

function usdFor(amount: number, symbol: string, prices: Record<string, number>): string {
  const rate = prices[symbol] ?? (symbol === 'USDT' || symbol === 'USDC' ? 1 : 0);
  return (amount * rate).toFixed(2);
}

async function fetchBitcoinBalance(address: string, prices: Record<string, number>): Promise<AssetBalance> {
  let btc = 0;
  const network = getNetwork('bitcoin');

  if (address) {
    try {
      const res = await fetch(`https://blockstream.info/api/address/${address}`);
      if (res.ok) {
        const data = (await res.json()) as {
          chain_stats?: { funded_txo_sum?: number; spent_txo_sum?: number };
        };
        const funded = data.chain_stats?.funded_txo_sum ?? 0;
        const spent = data.chain_stats?.spent_txo_sum ?? 0;
        btc = (funded - spent) / 1e8;
      }
    } catch {
      btc = 0;
    }
  }

  return {
    id: 'bitcoin-btc',
    networkId: 'bitcoin',
    networkName: network.name,
    symbol: 'BTC',
    name: 'Bitcoin',
    balance: formatAmount(btc, 8),
    balanceUsdApprox: usdFor(btc, 'BTC', prices),
    sendEnabled: false,
  };
}

async function fetchEthereumBalances(evmAddress: string, prices: Record<string, number>): Promise<AssetBalance[]> {
  const provider = getEthProvider();
  const network = getNetwork('ethereum');
  const assets: AssetBalance[] = [];

  try {
    const wei = await provider.getBalance(evmAddress);
    const eth = Number.parseFloat(ethers.formatEther(wei));
    assets.push({
      id: 'ethereum-eth',
      networkId: 'ethereum',
      networkName: network.name,
      symbol: 'ETH',
      name: 'Ethereum',
      balance: formatAmount(eth, 6),
      balanceUsdApprox: usdFor(eth, 'ETH', prices),
      sendEnabled: false,
    });
  } catch {
    assets.push({
      id: 'ethereum-eth',
      networkId: 'ethereum',
      networkName: network.name,
      symbol: 'ETH',
      name: 'Ethereum',
      balance: '0.00',
      balanceUsdApprox: '0.00',
      sendEnabled: false,
    });
  }

  const tokens = [
    { symbol: 'USDT', name: 'Tether USD', address: ETH_USDT, decimals: 6 },
    { symbol: 'USDC', name: 'USD Coin', address: ETH_USDC, decimals: 6 },
  ] as const;

  for (const token of tokens) {
    try {
      const contract = new ethers.Contract(token.address, ERC20_ABI, provider);
      const raw: bigint = await contract.balanceOf(evmAddress);
      const amount = Number.parseFloat(ethers.formatUnits(raw, token.decimals));
      assets.push({
        id: `ethereum-${token.symbol.toLowerCase()}`,
        networkId: 'ethereum',
        networkName: network.name,
        symbol: token.symbol,
        name: token.name,
        balance: formatAmount(amount),
        balanceUsdApprox: usdFor(amount, token.symbol, prices),
        sendEnabled: false,
      });
    } catch {
      assets.push({
        id: `ethereum-${token.symbol.toLowerCase()}`,
        networkId: 'ethereum',
        networkName: network.name,
        symbol: token.symbol,
        name: token.name,
        balance: '0.00',
        balanceUsdApprox: '0.00',
        sendEnabled: false,
      });
    }
  }

  return assets;
}

async function fetchTronBalances(tronAddress: string, prices: Record<string, number>): Promise<AssetBalance[]> {
  const network = getNetwork('tron');
  let trx = 0;
  let usdt = 0;

  if (tronAddress) {
    try {
      const res = await fetch(`https://api.trongrid.io/v1/accounts/${tronAddress}`);
      if (res.ok) {
        const json = (await res.json()) as {
          data?: Array<{
            balance?: number;
            trc20?: Array<Record<string, string>>;
          }>;
        };
        const account = json.data?.[0];
        trx = (account?.balance ?? 0) / 1e6;

        const trc20 = account?.trc20 ?? [];
        for (const entry of trc20) {
          const raw = entry[TRON_USDT];
          if (raw) {
            usdt = Number.parseFloat(raw) / 1e6;
          }
        }
      }
    } catch {
      trx = 0;
      usdt = 0;
    }
  }

  return [
    {
      id: 'tron-trx',
      networkId: 'tron',
      networkName: network.name,
      symbol: 'TRX',
      name: 'TRON',
      balance: formatAmount(trx),
      balanceUsdApprox: usdFor(trx, 'TRX', prices),
      sendEnabled: false,
    },
    {
      id: 'tron-usdt',
      networkId: 'tron',
      networkName: network.name,
      symbol: 'USDT',
      name: 'Tether USD (TRC-20)',
      balance: formatAmount(usdt),
      balanceUsdApprox: usdFor(usdt, 'USDT', prices),
      sendEnabled: false,
    },
  ];
}

async function fetchPolygonBalances(evmAddress: string, prices: Record<string, number>): Promise<AssetBalance[]> {
  const provider = getPolygonProvider();
  const network = getNetwork('polygon');
  const assets: AssetBalance[] = [];

  try {
    const wei = await provider.getBalance(evmAddress);
    const pol = Number.parseFloat(ethers.formatEther(wei));
    assets.push({
      id: 'polygon-pol',
      networkId: 'polygon',
      networkName: network.name,
      symbol: 'POL',
      name: 'Polygon',
      balance: formatAmount(pol),
      balanceUsdApprox: usdFor(pol, 'POL', prices),
      sendEnabled: false,
    });
  } catch {
    assets.push({
      id: 'polygon-pol',
      networkId: 'polygon',
      networkName: network.name,
      symbol: 'POL',
      name: 'Polygon',
      balance: '0.00',
      balanceUsdApprox: '0.00',
      sendEnabled: false,
    });
  }

  for (const [key, token] of Object.entries(CASE_STUDY_TOKENS) as [
    CaseStudyTokenKey,
    (typeof CASE_STUDY_TOKENS)[CaseStudyTokenKey],
  ][]) {
    try {
      const contract = new ethers.Contract(token.address, ERC20_ABI, provider);
      const raw: bigint = await contract.balanceOf(evmAddress);
      const amount = Number.parseFloat(ethers.formatUnits(raw, token.decimals));
      assets.push({
        id: `polygon-${key.toLowerCase()}`,
        networkId: 'polygon',
        networkName: network.name,
        symbol: token.symbol,
        name: `${token.name} (Polygon)`,
        balance: formatAmount(amount),
        balanceUsdApprox: usdFor(amount, token.symbol, prices),
        sendEnabled: true,
      });
    } catch {
      assets.push({
        id: `polygon-${key.toLowerCase()}`,
        networkId: 'polygon',
        networkName: network.name,
        symbol: token.symbol,
        name: `${token.name} (Polygon)`,
        balance: '0.00',
        balanceUsdApprox: '0.00',
        sendEnabled: true,
      });
    }
  }

  return assets;
}

export async function fetchMultiChainBalances(addresses: ChainAddresses): Promise<MultiChainSnapshot> {
  const prices = await fetchUsdPrices();

  const [bitcoin, ethereum, tron, polygon] = await Promise.all([
    fetchBitcoinBalance(addresses.bitcoin, prices),
    fetchEthereumBalances(addresses.evm, prices),
    fetchTronBalances(addresses.tron, prices),
    fetchPolygonBalances(addresses.evm, prices),
  ]);

  const assets = [bitcoin, ...ethereum, ...tron, ...polygon];
  const totalUsdApprox = assets.reduce(
    (sum, asset) => sum + Number.parseFloat(asset.balanceUsdApprox || '0'),
    0,
  );

  return { assets, totalUsdApprox, addresses };
}

export function groupAssetsByNetwork(assets: AssetBalance[]): Map<NetworkId, AssetBalance[]> {
  const grouped = new Map<NetworkId, AssetBalance[]>();
  for (const asset of assets) {
    const list = grouped.get(asset.networkId) ?? [];
    list.push(asset);
    grouped.set(asset.networkId, list);
  }
  return grouped;
}
