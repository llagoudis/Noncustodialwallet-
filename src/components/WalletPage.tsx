import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Check, KeyRound, LogOut, RefreshCw } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import RequireCaseStudyWallet from './RequireCaseStudyWallet';
import WalletActionButtons from './WalletActionButtons';
import UnlockWalletModal from './UnlockWalletModal';
import {
  clearCaseStudyWallet,
  getCaseStudyWallet,
  isWalletSessionUnlocked,
  setWalletSessionUnlocked,
} from '../utils/caseStudyWallet';
import { decryptMnemonic, fetchTokenBalances, TokenBalance } from '../utils/caseStudyCrypto';
import { clearSessionMnemonic, setSessionMnemonic } from '../utils/caseStudySession';

const WalletPageContent: React.FC = () => {
  const navigate = useNavigate();
  const wallet = getCaseStudyWallet();
  const walletAddress = wallet?.address;
  const [balances, setBalances] = useState<TokenBalance[]>([]);
  const [loadingBalances, setLoadingBalances] = useState(true);
  const [copied, setCopied] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [revealedPhrase, setRevealedPhrase] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(isWalletSessionUnlocked());

  const loadBalances = useCallback(async (showLoading = false) => {
    if (!walletAddress) return;
    if (showLoading) setLoadingBalances(true);
    try {
      const data = await fetchTokenBalances(walletAddress);
      setBalances(data);
    } finally {
      setLoadingBalances(false);
    }
  }, [walletAddress]);

  useEffect(() => {
    document.title = 'Layer2wallet · Wallet';
    void loadBalances(true);
  }, [loadBalances]);

  if (!wallet) return null;

  const totalUsd = balances.reduce((sum, t) => sum + Number.parseFloat(t.balanceUsdApprox || '0'), 0);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(wallet.address)}`;

  const copyAddress = async () => {
    await navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleUnlock = async (password: string) => {
    const phrase = await decryptMnemonic(wallet, password);
    setSessionMnemonic(phrase);
    setWalletSessionUnlocked(true);
    setUnlocked(true);
    setRevealedPhrase(phrase);
  };

  const lockWallet = () => {
    clearSessionMnemonic();
    setWalletSessionUnlocked(false);
    setUnlocked(false);
    setRevealedPhrase(null);
  };

  const resetWallet = () => {
    if (!window.confirm('Remove this wallet from this browser? You need your recovery phrase to restore it.')) return;
    clearSessionMnemonic();
    clearCaseStudyWallet();
    navigate('/create-wallet');
  };

  const phraseWords = revealedPhrase?.split(' ').filter(Boolean) ?? [];

  return (
    <CaseStudyLayout>
      <div className="overflow-hidden rounded-2xl border border-[#c7d0fc] bg-white shadow-lg">
        <div className="bg-gradient-to-br from-[#536CF1] to-[#4558d4] px-6 py-8 text-white">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-white/60">Welcome back</p>
              <h1 className="mb-0 text-xl font-bold">{wallet.username}</h1>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium">Polygon</span>
          </div>
          <p className="mb-1 text-sm text-white/70">Total balance</p>
          <p className="mb-0 text-4xl font-bold tracking-tight">
            {loadingBalances ? '—' : `$${totalUsd.toFixed(2)}`}
          </p>
          <p className="mt-2 mb-0 text-xs text-white/50">
            Non-custodial · You control your keys and recovery phrase
          </p>
        </div>

        <div className="p-6">
          <WalletActionButtons className="mb-6" />

          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="mb-0 text-sm font-bold text-[#111827]">Tokens</h2>
              <button
                type="button"
                onClick={() => void loadBalances(false)}
                className="inline-flex items-center gap-1 text-xs text-[#536CF1]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            </div>
            <div className="space-y-2">
              {balances.map((token) => (
                <div
                  key={token.key}
                  className="flex items-center justify-between rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3"
                >
                  <div>
                    <p className="mb-0 text-sm font-semibold text-[#111827]">{token.symbol}</p>
                    <p className="mb-0 text-xs text-[#6b7280]">{token.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="mb-0 text-sm font-semibold text-[#111827]">{token.balance}</p>
                    <p className="mb-0 text-xs text-[#6b7280]">≈ ${token.balanceUsdApprox}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Wallet address</p>
            <div className="flex items-start gap-3">
              <img src={qrUrl} alt="" className="hidden h-20 w-20 rounded-lg border border-[#e5e7eb] bg-white p-1 sm:block" />
              <div className="flex-1">
                <code className="break-all text-xs text-[#111827]">{wallet.address}</code>
                <button
                  type="button"
                  onClick={() => void copyAddress()}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#536CF1]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy address'}
                </button>
              </div>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setUnlockOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#c7d0fc] bg-[#eff1fe] px-4 py-2 text-xs font-medium text-[#536CF1] hover:bg-[#e0e6fd]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Show recovery phrase
            </button>
            {unlocked && (
              <button
                type="button"
                onClick={lockWallet}
                className="inline-flex items-center gap-2 rounded-xl border border-[#c7d0fc] px-4 py-2 text-xs font-medium text-[#536CF1] hover:bg-[#eff1fe]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Lock wallet
              </button>
            )}
            <button
              type="button"
              onClick={resetWallet}
              className="inline-flex items-center gap-2 rounded-xl border border-[#d1d5db] px-4 py-2 text-xs font-medium text-[#6b7280] hover:bg-[#f9fafb]"
            >
              Reset on this device
            </button>
          </div>

          {revealedPhrase && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-800">Recovery phrase</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {phraseWords.map((word, i) => (
                  <div key={`${word}-${i}`} className="rounded-lg bg-white px-2 py-1.5 text-xs text-[#111827]">
                    <span className="mr-1 text-[#9ca3af]">{i + 1}.</span>
                    {word}
                  </div>
                ))}
              </div>
            </div>
          )}

          <Link to="/" className="text-xs text-[#536CF1] no-underline hover:underline">
            Back to home
          </Link>
        </div>
      </div>

      <UnlockWalletModal
        open={unlockOpen}
        title="Show recovery phrase"
        onClose={() => setUnlockOpen(false)}
        onUnlock={handleUnlock}
      />
    </CaseStudyLayout>
  );
};

const WalletPage: React.FC = () => (
  <RequireCaseStudyWallet>
    <WalletPageContent />
  </RequireCaseStudyWallet>
);

export default WalletPage;
