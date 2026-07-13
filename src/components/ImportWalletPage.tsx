import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CaseStudyLayout from './CaseStudyLayout';
import { getCaseStudyWallet, setWalletSessionUnlocked } from '../utils/caseStudyWallet';
import { createWalletRecord, getWalletFromMnemonic } from '../utils/caseStudyCrypto';

const ImportWalletPage: React.FC = () => {
  const navigate = useNavigate();
  const existing = getCaseStudyWallet();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Layer2wallet · Import wallet';
    if (existing) {
      navigate('/wallet', { replace: true });
    }
  }, [existing, navigate]);

  const importWallet = async () => {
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
    if (!mnemonic.trim()) {
      setError('Enter your 12 or 24 word recovery phrase.');
      return;
    }

    setLoading(true);
    try {
      const wallet = await getWalletFromMnemonic(mnemonic);
      await createWalletRecord(name, password, mnemonic.trim(), wallet.address);
      setWalletSessionUnlocked(true);
      navigate('/wallet');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid recovery phrase');
    } finally {
      setLoading(false);
    }
  };

  return (
    <CaseStudyLayout>
      <div className="rounded-2xl border border-[#c7d0fc] bg-white p-6 shadow-lg sm:p-8">
        <h1 className="mb-2 text-2xl font-bold">Import wallet</h1>
        <p className="mb-6 text-sm text-[#6b7280]">
          Restore a non-custodial wallet using your recovery phrase. Your phrase is encrypted on this device only.
        </p>

        <div className="mb-4 space-y-4">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Wallet password"
            className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm password"
            className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
          />
          <textarea
            value={mnemonic}
            onChange={(e) => setMnemonic(e.target.value)}
            placeholder="Recovery phrase (12 or 24 words)"
            rows={4}
            className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
          />
        </div>

        {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}

        <button
          type="button"
          disabled={loading}
          onClick={() => void importWallet()}
          className="mb-4 w-full rounded-xl bg-[#536CF1] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4558d4] disabled:opacity-60"
        >
          {loading ? 'Importing…' : 'Import wallet'}
        </button>

        <p className="mb-0 text-center text-sm text-[#6b7280]">
          Need a new wallet?{' '}
          <Link to="/create-wallet" className="text-[#536CF1]">
            Create wallet
          </Link>
        </p>
      </div>
    </CaseStudyLayout>
  );
};

export default ImportWalletPage;
