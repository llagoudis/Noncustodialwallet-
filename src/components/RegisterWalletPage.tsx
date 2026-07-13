import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ethers } from 'ethers';
import { Copy, Check, AlertTriangle } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import { getCaseStudyWallet, setWalletSessionUnlocked } from '../utils/caseStudyWallet';
import { createWalletRecord } from '../utils/caseStudyCrypto';
import { cn } from '../utils/cn';

type Step = 'account' | 'reveal' | 'confirm';

const RegisterWalletPage: React.FC = () => {
  const navigate = useNavigate();
  const existing = getCaseStudyWallet();

  const [step, setStep] = useState<Step>('account');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [savedPhrase, setSavedPhrase] = useState(false);
  const [copiedField, setCopiedField] = useState<'address' | 'phrase' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const words = useMemo(() => mnemonic.split(' ').filter(Boolean), [mnemonic]);

  useEffect(() => {
    document.title = 'Layer2wallet · Create account';
    if (existing) {
      navigate('/wallet', { replace: true });
    }
  }, [existing, navigate]);

  const createAccount = () => {
    setError(null);

    const name = username.trim();
    if (name.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const wallet = ethers.Wallet.createRandom();
      setAddress(wallet.address);
      setMnemonic(wallet.mnemonic?.phrase ?? '');
      setStep('reveal');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not generate wallet');
    }
  };

  const copyText = async (text: string, field: 'address' | 'phrase') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setError('Copy failed — select and copy manually.');
    }
  };

  const finishSetup = async () => {
    if (!savedPhrase) return;
    setSaving(true);
    setError(null);
    try {
      await createWalletRecord(username.trim(), password, mnemonic, address);
      setWalletSessionUnlocked(true);
      navigate('/wallet');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save wallet');
    } finally {
      setSaving(false);
    }
  };

  return (
    <CaseStudyLayout>
      <div className="rounded-2xl border border-[#c7d0fc] bg-white p-6 shadow-lg sm:p-8">
        <h1 className="mb-2 text-2xl font-bold">Create your wallet</h1>
        <p className="mb-6 text-sm text-[#6b7280]">
          Choose a username and password. Your recovery phrase is generated locally — we never custody your keys or
          funds.
        </p>

        {step === 'account' && (
          <>
            <div className="mb-6 space-y-4">
              <div>
                <label htmlFor="username" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
                  Username
                </label>
                <input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
                  placeholder="yourname"
                />
              </div>
              <div>
                <label htmlFor="password" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
                  Wallet password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
                  placeholder="Encrypts your recovery phrase on this device"
                />
              </div>
              <div>
                <label htmlFor="confirm" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
                  Confirm password
                </label>
                <input
                  id="confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <div className="mb-1 flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4" />
                Non-custodial
              </div>
              <p className="mb-0">
                Save your recovery phrase offline. If you lose it, we cannot restore your wallet.
              </p>
            </div>

            {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}

            <button
              type="button"
              onClick={createAccount}
              className="mb-4 w-full rounded-xl bg-[#536CF1] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4558d4]"
            >
              Generate wallet
            </button>

            <p className="mb-0 text-center text-sm text-[#6b7280]">
              Already have a recovery phrase?{' '}
              <Link to="/import-wallet" className="text-[#536CF1]">
                Import wallet
              </Link>
            </p>
          </>
        )}

        {step === 'reveal' && (
          <>
            <div className="mb-4 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Account</p>
              <p className="mb-0 text-sm font-medium text-[#111827]">{username}</p>
            </div>

            <div className="mb-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Wallet address</p>
              <div className="flex items-start gap-2 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3">
                <code className="flex-1 break-all text-xs text-[#111827]">{address}</code>
                <button type="button" className="shrink-0 text-[#536CF1]" onClick={() => void copyText(address, 'address')}>
                  {copiedField === 'address' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="mb-0 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
                  Recovery phrase — write it down
                </p>
                <button type="button" className="text-xs font-medium text-[#536CF1]" onClick={() => void copyText(mnemonic, 'phrase')}>
                  {copiedField === 'phrase' ? 'Copied' : 'Copy all'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4 sm:grid-cols-3">
                {words.map((word, i) => (
                  <div key={`${word}-${i}`} className="rounded-lg bg-white px-2 py-1.5 text-xs">
                    <span className="mr-1 text-[#9ca3af]">{i + 1}.</span>
                    {word}
                  </div>
                ))}
              </div>
            </div>

            <label className="mb-6 flex cursor-pointer items-start gap-3 text-sm text-[#374151]">
              <input type="checkbox" className="mt-1" checked={savedPhrase} onChange={(e) => setSavedPhrase(e.target.checked)} />
              <span>I saved my recovery phrase securely. I understand Layer2wallet does not store it.</span>
            </label>

            {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}

            <button
              type="button"
              disabled={!savedPhrase || saving}
              onClick={() => void finishSetup()}
              className={cn(
                'w-full rounded-xl px-6 py-3 text-sm font-semibold text-white',
                savedPhrase && !saving ? 'bg-[#536CF1] hover:bg-[#4558d4]' : 'cursor-not-allowed bg-[#9ca3af]',
              )}
            >
              {saving ? 'Saving…' : 'Open my wallet'}
            </button>
          </>
        )}
      </div>
    </CaseStudyLayout>
  );
};

export default RegisterWalletPage;
