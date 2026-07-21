import { clearSessionMnemonic } from './caseStudySession';
import { ChainAddresses } from './chainAddresses';

const STORAGE_KEY = 'layer2Wallet';

export interface CaseStudyWallet {
  username: string;
  /** Primary EVM address (Polygon / Ethereum). */
  address: string;
  /** Per-chain receive addresses derived from the same recovery phrase. */
  chainAddresses?: ChainAddresses;
  createdAt: string;
  salt: string;
  encryptedMnemonic: string;
  iv: string;
}

export function getCaseStudyWallet(): CaseStudyWallet | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as CaseStudyWallet;
    if (!parsed?.address || !parsed?.encryptedMnemonic || !parsed?.username) return null;

    return parsed;
  } catch {
    return null;
  }
}

export function saveCaseStudyWalletRecord(record: CaseStudyWallet): CaseStudyWallet {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  return record;
}

export function clearCaseStudyWallet(): void {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem('layer2WalletUnlocked');
  clearSessionMnemonic();
}

export function isWalletSessionUnlocked(): boolean {
  return sessionStorage.getItem('layer2WalletUnlocked') === '1';
}

export function setWalletSessionUnlocked(unlocked: boolean): void {
  if (unlocked) {
    sessionStorage.setItem('layer2WalletUnlocked', '1');
  } else {
    sessionStorage.removeItem('layer2WalletUnlocked');
  }
}
