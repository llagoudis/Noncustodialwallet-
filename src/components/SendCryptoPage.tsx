import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import RequireCaseStudyWallet from './RequireCaseStudyWallet';
import UnlockWalletModal from './UnlockWalletModal';
import { getCaseStudyWallet, setWalletSessionUnlocked } from '../utils/caseStudyWallet';
import { decryptMnemonic, sendToken, CaseStudyTokenKey, CASE_STUDY_TOKENS } from '../utils/caseStudyCrypto';
import { getSessionMnemonic, setSessionMnemonic } from '../utils/caseStudySession';
import { cn } from '../utils/cn';

const SendCryptoPageContent: React.FC = () => {
  const navigate = useNavigate();
  const wallet = getCaseStudyWallet();
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [tokenKey, setTokenKey] = useState<CaseStudyTokenKey>('USDT');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [pendingSend, setPendingSend] = useState(false);

  useEffect(() => {
    document.title = 'Layer2wallet · Send';
  }, []);

  if (!wallet) return null;

  const executeSend = async (mnemonic: string) => {
    setLoading(true);
    setError(null);
    try {
      const hash = await sendToken({
        mnemonic,
        tokenKey,
        toAddress: toAddress.trim(),
        amount,
      });
      setTxHash(hash);
      setSessionMnemonic(mnemonic);
      setWalletSessionUnlocked(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Transaction failed');
    } finally {
      setLoading(false);
      setPendingSend(false);
    }
  };

  const startSend = () => {
    setError(null);
    if (!toAddress.trim() || !amount.trim()) {
      setError('Enter recipient address and amount.');
      return;
    }

    const cached = getSessionMnemonic();
    if (cached) {
      void executeSend(cached);
      return;
    }

    setPendingSend(true);
    setUnlockOpen(true);
  };

  const handleUnlock = async (password: string) => {
    const mnemonic = await decryptMnemonic(wallet, password);
    setSessionMnemonic(mnemonic);
    if (pendingSend) {
      await executeSend(mnemonic);
    }
  };

  return (
    <CaseStudyLayout>
      <Link to="/wallet" className="mb-4 inline-flex items-center gap-1 text-sm text-[#536CF1] no-underline hover:underline">
        <ArrowLeft className="h-4 w-4" />
        Back to wallet
      </Link>

      <div className="rounded-2xl border border-[#c7d0fc] bg-white p-6 shadow-lg sm:p-8">
        <h1 className="mb-2 text-2xl font-bold">Send crypto</h1>
        <p className="mb-2 text-sm text-[#6b7280]">
          Withdraw from your non-custodial wallet. Transactions are signed locally with your recovery phrase.
        </p>
        <p className="mb-6 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3 text-xs text-[#6b7280]">
          Sending is enabled on <strong className="text-[#111827]">Polygon</strong> (USDT & USDC). Bitcoin, Ethereum,
          and TRON balances are shown in your wallet — on-chain send for those networks is coming soon.
        </p>

        {txHash ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-500" />
            <h2 className="mb-2 text-lg font-bold">Transaction sent</h2>
            <p className="mb-4 break-all text-xs text-[#6b7280]">{txHash}</p>
            <a
              href={`https://polygonscan.com/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mr-3 text-sm text-[#536CF1] no-underline hover:underline"
            >
              View on Polygonscan
            </a>
            <button
              type="button"
              onClick={() => navigate('/wallet')}
              className="text-sm text-[#374151] underline"
            >
              Back to wallet
            </button>
          </div>
        ) : (
          <>
            <div className="mb-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Token</label>
                <select
                  value={tokenKey}
                  onChange={(e) => setTokenKey(e.target.value as CaseStudyTokenKey)}
                  className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
                >
                  {(Object.keys(CASE_STUDY_TOKENS) as CaseStudyTokenKey[]).map((key) => (
                    <option key={key} value={key}>
                      {CASE_STUDY_TOKENS[key].symbol}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Recipient address</label>
                <input
                  value={toAddress}
                  onChange={(e) => setToAddress(e.target.value)}
                  placeholder="0x…"
                  className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Amount</label>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="mb-4 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3 text-xs text-[#6b7280]">
              From: <code className="text-[#111827]">{wallet.address}</code>
            </div>

            {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}

            <button
              type="button"
              disabled={loading}
              onClick={startSend}
              className={cn(
                'w-full rounded-xl px-6 py-3 text-sm font-semibold text-white',
                loading ? 'bg-[#9ca3af]' : 'bg-[#536CF1] hover:bg-[#4558d4]',
              )}
            >
              {loading ? 'Sending…' : 'Send'}
            </button>
          </>
        )}
      </div>

      <UnlockWalletModal
        open={unlockOpen}
        title="Unlock wallet to send"
        onClose={() => {
          setUnlockOpen(false);
          setPendingSend(false);
        }}
        onUnlock={handleUnlock}
      />
    </CaseStudyLayout>
  );
};

const SendCryptoPage: React.FC = () => (
  <RequireCaseStudyWallet>
    <SendCryptoPageContent />
  </RequireCaseStudyWallet>
);

export default SendCryptoPage;
