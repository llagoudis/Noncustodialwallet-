import { ethers } from 'ethers';
import { deriveAllChainAddresses, ChainAddresses } from './chainAddresses';
import {
  CaseStudyWallet,
  saveCaseStudyWalletRecord,
} from './caseStudyWallet';

const POLYGON_RPC =
  process.env.REACT_APP_POLYGON_RPC_URL || 'https://polygon-bor-rpc.publicnode.com';

let polygonProvider: ethers.JsonRpcProvider | null = null;

const ERC20_ABI = [
  'function transfer(address to, uint256 amount) external returns (bool)',
  'function balanceOf(address account) external view returns (uint256)',
  'function decimals() external view returns (uint8)',
];

export const CASE_STUDY_TOKENS = {
  USDT: {
    symbol: 'USDT',
    name: 'Tether USD',
    address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
    decimals: 6,
    moonPayCode: 'usdt_polygon',
    moonPaySandboxCode: 'usdt',
  },
  USDC: {
    symbol: 'USDC',
    name: 'USD Coin',
    address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
    decimals: 6,
    moonPayCode: 'usdc_polygon',
    moonPaySandboxCode: 'usdc',
  },
} as const;

export type CaseStudyTokenKey = keyof typeof CASE_STUDY_TOKENS;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 120_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptMnemonic(mnemonic: string, password: string): Promise<{
  salt: string;
  iv: string;
  encryptedMnemonic: string;
}> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const enc = new TextEncoder();
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(mnemonic),
  );

  return {
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    encryptedMnemonic: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptMnemonic(record: CaseStudyWallet, password: string): Promise<string> {
  const salt = base64ToBytes(record.salt);
  const iv = base64ToBytes(record.iv);
  const data = base64ToBytes(record.encryptedMnemonic);
  const key = await deriveKey(password, salt);

  try {
    const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
    return new TextDecoder().decode(plaintext);
  } catch {
    throw new Error('Incorrect password or corrupted wallet data.');
  }
}

export async function createWalletRecord(
  username: string,
  password: string,
  mnemonic: string,
  address: string,
): Promise<CaseStudyWallet> {
  const encrypted = await encryptMnemonic(mnemonic, password);
  const chainAddresses = deriveAllChainAddresses(mnemonic);
  const record: CaseStudyWallet = {
    username: username.trim(),
    address: address || chainAddresses.evm,
    chainAddresses,
    createdAt: new Date().toISOString(),
    ...encrypted,
  };
  return saveCaseStudyWalletRecord(record);
}

/** Resolve chain addresses for wallets created before multi-chain support. */
export function ensureChainAddresses(
  wallet: CaseStudyWallet,
  mnemonic?: string | null,
): ChainAddresses {
  if (wallet.chainAddresses) {
    return wallet.chainAddresses;
  }

  if (mnemonic) {
    const chainAddresses = deriveAllChainAddresses(mnemonic);
    const updated: CaseStudyWallet = { ...wallet, chainAddresses, address: chainAddresses.evm };
    saveCaseStudyWalletRecord(updated);
    return chainAddresses;
  }

  return {
    evm: wallet.address,
    bitcoin: '',
    tron: '',
  };
}

export function getWalletChainAddresses(wallet: CaseStudyWallet, mnemonic?: string | null): ChainAddresses {
  return ensureChainAddresses(wallet, mnemonic);
}

export function getPolygonProvider(): ethers.JsonRpcProvider {
  if (!polygonProvider) {
    polygonProvider = new ethers.JsonRpcProvider(POLYGON_RPC, 137, { staticNetwork: true });
  }
  return polygonProvider;
}

export async function getWalletFromMnemonic(mnemonic: string) {
  const normalized = mnemonic.trim().toLowerCase().replace(/\s+/g, ' ');
  return ethers.Wallet.fromPhrase(normalized, getPolygonProvider());
}

export interface TokenBalance {
  key: CaseStudyTokenKey;
  symbol: string;
  name: string;
  balance: string;
  balanceUsdApprox: string;
}

export async function fetchTokenBalances(address: string): Promise<TokenBalance[]> {
  const provider = getPolygonProvider();
  const results: TokenBalance[] = [];

  for (const [key, token] of Object.entries(CASE_STUDY_TOKENS) as [CaseStudyTokenKey, typeof CASE_STUDY_TOKENS[CaseStudyTokenKey]][]) {
    try {
      const contract = new ethers.Contract(token.address, ERC20_ABI, provider);
      const raw: bigint = await contract.balanceOf(address);
      const formatted = ethers.formatUnits(raw, token.decimals);
      const numeric = Number.parseFloat(formatted);
      results.push({
        key,
        symbol: token.symbol,
        name: token.name,
        balance: numeric.toFixed(numeric >= 1 ? 2 : 6),
        balanceUsdApprox: numeric.toFixed(2),
      });
    } catch {
      results.push({
        key,
        symbol: token.symbol,
        name: token.name,
        balance: '0.00',
        balanceUsdApprox: '0.00',
      });
    }
  }

  return results;
}

export async function sendToken(params: {
  mnemonic: string;
  tokenKey: CaseStudyTokenKey;
  toAddress: string;
  amount: string;
}): Promise<string> {
  const { mnemonic, tokenKey, toAddress, amount } = params;
  const token = CASE_STUDY_TOKENS[tokenKey];

  if (!ethers.isAddress(toAddress)) {
    throw new Error('Invalid recipient address.');
  }

  const wallet = await getWalletFromMnemonic(mnemonic);
  const connected = wallet.connect(getPolygonProvider());
  const contract = new ethers.Contract(token.address, ERC20_ABI, connected);
  const value = ethers.parseUnits(amount, token.decimals);

  const tx = await contract.transfer(toAddress, value);
  const receipt = await tx.wait();
  return receipt?.hash ?? tx.hash;
}

export function moonPayCodeForToken(tokenKey: CaseStudyTokenKey, sandbox: boolean): string {
  const token = CASE_STUDY_TOKENS[tokenKey];
  return sandbox ? token.moonPaySandboxCode : token.moonPayCode;
}
