import React, { useState } from 'react';
import { cn } from '../utils/cn';

interface UnlockWalletModalProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  onUnlock: (password: string) => Promise<void>;
}

const UnlockWalletModal: React.FC<UnlockWalletModalProps> = ({
  open,
  title = 'Unlock wallet',
  onClose,
  onUnlock,
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onUnlock(password);
      setPassword('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlock failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={(e) => void submit(e)}
        className="w-full max-w-md rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-xl"
      >
        <h2 className="mb-2 text-lg font-bold">{title}</h2>
        <p className="mb-4 text-sm text-[#6b7280]">
          Enter your wallet password to access your recovery phrase or sign a transaction.
        </p>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Wallet password"
          className="mb-4 w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
          autoFocus
        />

        {error && (
          <p className="mb-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[#d1d5db] px-4 py-2.5 text-sm font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !password}
            className={cn(
              'flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-white',
              loading || !password ? 'bg-[#9ca3af]' : 'bg-[#2297D1] hover:bg-[#1d81b2]',
            )}
          >
            {loading ? 'Unlocking…' : 'Unlock'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UnlockWalletModal;
