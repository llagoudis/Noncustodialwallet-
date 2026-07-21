import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Check, KeyRound, LogOut, RefreshCw } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import RequireCaseStudyWallet from './RequireCaseStudyWallet';
import WalletActionButtons from './WalletActionButtons';
import UnlockWalletModal from './UnlockWalletModal';
import {
  CaseStudyWallet,
  clearCaseStudyWallet,
  getCaseStudyWallet,
  isWalletSessionUnlocked,
  setWalletSessionUnlocked,
} from '../utils/caseStudyWallet';
import {
  decryptMnemonic,
  ensureChainAddresses,
  getWalletChainAddresses,
} from '../utils/caseStudyCrypto';
import {
  AssetBalance,
  fetchMultiChainBalances,
  groupAssetsByNetwork,
} from '../utils/multiChainBalances';
import { WALLET_NETWORKS, NetworkId } from '../utils/walletNetworks';
import { clearSessionMnemonic, getSessionMnemonic, setSessionMnemonic } from '../utils/caseStudySession';

const WalletPageContent: React.FC = () => {
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<CaseStudyWallet | null>(() => getCaseStudyWallet());
  const [assets, setAssets] = useState<AssetBalance[]>([]);
  const [totalUsd, setTotalUsd] = useState(0);
  const [loadingBalances, setLoadingBalances] = useState(true);
  const [copied, setCopied] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [revealedPhrase, setRevealedPhrase] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(isWalletSessionUnlocked());
  const [activeNetwork, setActiveNetwork] = useState<NetworkId | 'all'>('all');
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const hasLoadedOnceRef = useRef(false);
  const fetchSeqRef = useRef(0);

  const chainAddresses = useMemo(() => {
    if (!wallet) return null;
    return getWalletChainAddresses(wallet, getSessionMnemonic());
  }, [wallet]);

  const addressKey = chainAddresses
    ? `${chainAddresses.evm}|${chainAddresses.bitcoin}|${chainAddresses.tron}`
    : '';

  const loadBalances = useCallback(
    async (showLoading = false) => {
      if (!chainAddresses?.evm) return;

      const fetchId = ++fetchSeqRef.current;
      const showSpinner = showLoading && !hasLoadedOnceRef.current;
      if (showSpinner) setLoadingBalances(true);

      try {
        const snapshot = await fetchMultiChainBalances(chainAddresses);
        if (fetchId !== fetchSeqRef.current) return;

        setAssets(snapshot.assets);
        setTotalUsd(snapshot.totalUsdApprox);
        hasLoadedOnceRef.current = true;
        setHasLoadedOnce(true);
      } finally {
        if (fetchId === fetchSeqRef.current) {
          setLoadingBalances(false);
        }
      }
    },
    [chainAddresses],
  );

  useEffect(() => {
    document.title = 'Layer2wallet · Wallet';
  }, []);

  useEffect(() => {
    if (!addressKey) return;
    void loadBalances(true);
  }, [addressKey, loadBalances]);

  const showBalancePlaceholder = loadingBalances && !hasLoadedOnce;

  if (!wallet || !chainAddresses) return null;

  const grouped = groupAssetsByNetwork(assets);
  const visibleNetworks =
    activeNetwork === 'all'
      ? WALLET_NETWORKS
      : WALLET_NETWORKS.filter((n) => n.id === activeNetwork);

  const displayAddress =
    activeNetwork === 'all' || activeNetwork === 'ethereum' || activeNetwork === 'polygon'
      ? chainAddresses.evm
      : activeNetwork === 'bitcoin'
        ? chainAddresses.bitcoin
        : chainAddresses.tron;

  const qrUrl = displayAddress
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(displayAddress)}`
    : '';

  const copyAddress = async () => {
    if (!displayAddress) return;
    await navigator.clipboard.writeText(displayAddress);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleUnlock = async (password: string) => {
    const phrase = await decryptMnemonic(wallet, password);
    setSessionMnemonic(phrase);
    setWalletSessionUnlocked(true);
    setUnlocked(true);
    setRevealedPhrase(phrase);
    ensureChainAddresses(wallet, phrase);
    setWallet(getCaseStudyWallet());
    void loadBalances(false);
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
  const missingMultiChain = !wallet.chainAddresses && !chainAddresses.bitcoin;

  return (
    <CaseStudyLayout>
      <div className="overflow-hidden rounded-2xl border border-[#c7d0fc] bg-white shadow-lg">
        <div className="bg-gradient-to-br from-[#536CF1] to-[#4558d4] px-6 py-8 text-white">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-white/60">Welcome back</p>
              <h1 className="mb-0 text-xl font-bold">{wallet.username}</h1>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium">
              {WALLET_NETWORKS.length} networks
            </span>
          </div>
          <p className="mb-1 text-sm text-white/70">Total balance</p>
          <p className="mb-0 text-4xl font-bold tracking-tight tabular-nums">
            {showBalancePlaceholder ? '—' : `$${totalUsd.toFixed(2)}`}
          </p>
          <p className="mt-2 mb-0 text-xs text-white/50">
            Non-custodial · Bitcoin, Ethereum, TRON & Polygon from one recovery phrase
          </p>
        </div>

        <div className="p-6">
          <WalletActionButtons className="mb-6" />

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveNetwork('all')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                activeNetwork === 'all' ? 'bg-[#536CF1] text-white' : 'bg-[#f1f5f9] text-slate-600'
              }`}
            >
              All networks
            </button>
            {WALLET_NETWORKS.map((network) => (
              <button
                key={network.id}
                type="button"
                onClick={() => setActiveNetwork(network.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  activeNetwork === network.id ? 'bg-[#536CF1] text-white' : 'bg-[#f1f5f9] text-slate-600'
                }`}
              >
                {network.name}
              </button>
            ))}
          </div>

          {missingMultiChain && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              Unlock your wallet once to derive Bitcoin and TRON addresses from your recovery phrase.
            </p>
          )}

          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="mb-0 text-sm font-bold text-[#111827]">Assets</h2>
              <button
                type="button"
                onClick={() => void loadBalances(false)}
                className="inline-flex items-center gap-1 text-xs text-[#536CF1]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            </div>

            <div className="space-y-4">
              {visibleNetworks.map((network) => {
                const networkAssets = grouped.get(network.id) ?? [];
                if (networkAssets.length === 0 && activeNetwork !== 'all' && activeNetwork !== network.id) {
                  return null;
                }

                return (
                  <div key={network.id}>
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: network.accent }}
                      />
                      <h3 className="mb-0 text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
                        {network.name}
                      </h3>
                    </div>
                    <div className="space-y-2">
                      {networkAssets.map((token) => (
                        <div
                          key={token.id}
                          className="flex items-center justify-between rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3"
                        >
                          <div>
                            <p className="mb-0 text-sm font-semibold text-[#111827]">{token.symbol}</p>
                            <p className="mb-0 text-xs text-[#6b7280]">{token.name}</p>
                          </div>
                          <div className="text-right">
                            <p className="mb-0 text-sm font-semibold text-[#111827] tabular-nums">
                              {showBalancePlaceholder ? '—' : token.balance}
                            </p>
                            <p className="mb-0 text-xs text-[#6b7280]">
                              {showBalancePlaceholder ? '' : `≈ $${token.balanceUsdApprox}`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
              {activeNetwork === 'all' ? 'Primary address (EVM)' : `${getNetworkLabel(activeNetwork)} address`}
            </p>
            <div className="flex items-start gap-3">
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt=""
                  className="hidden h-20 w-20 rounded-lg border border-[#e5e7eb] bg-white p-1 sm:block"
                />
              )}
              <div className="flex-1">
                {displayAddress ? (
                  <code className="break-all text-xs text-[#111827]">{displayAddress}</code>
                ) : (
                  <p className="mb-0 text-xs text-[#6b7280]">Unlock wallet to show this network address.</p>
                )}
                {displayAddress && (
                  <button
                    type="button"
                    onClick={() => void copyAddress()}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#536CF1]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy address'}
                  </button>
                )}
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

function getNetworkLabel(id: NetworkId): string {
  return WALLET_NETWORKS.find((n) => n.id === id)?.name ?? id;
}

const WalletPage: React.FC = () => (
  <RequireCaseStudyWallet>
    <WalletPageContent />
  </RequireCaseStudyWallet>
);

export default WalletPage;
