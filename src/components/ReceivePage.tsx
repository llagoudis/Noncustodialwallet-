import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import RequireCaseStudyWallet from './RequireCaseStudyWallet';
import { getCaseStudyWallet } from '../utils/caseStudyWallet';
import { getWalletChainAddresses } from '../utils/caseStudyCrypto';
import { WALLET_NETWORKS, NetworkId } from '../utils/walletNetworks';
import { getSessionMnemonic } from '../utils/caseStudySession';
import { cn } from '../utils/cn';

const ReceivePageContent: React.FC = () => {
  const wallet = getCaseStudyWallet();
  const [networkId, setNetworkId] = useState<NetworkId>('polygon');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = 'Layer2wallet · Receive';
  }, []);

  const chainAddresses = useMemo(() => {
    if (!wallet) return null;
    return getWalletChainAddresses(wallet, getSessionMnemonic());
  }, [wallet]);

  if (!wallet || !chainAddresses) return null;

  const network = WALLET_NETWORKS.find((n) => n.id === networkId) ?? WALLET_NETWORKS[3];

  const receiveAddress =
    networkId === 'bitcoin'
      ? chainAddresses.bitcoin
      : networkId === 'tron'
        ? chainAddresses.tron
        : chainAddresses.evm;

  const qrUrl = receiveAddress
    ? `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(receiveAddress)}`
    : '';

  const copyAddress = async () => {
    if (!receiveAddress) return;
    await navigator.clipboard.writeText(receiveAddress);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <CaseStudyLayout>
      <Link to="/wallet" className="mb-4 inline-flex items-center gap-1 text-sm text-[#536CF1] no-underline hover:underline">
        <ArrowLeft className="h-4 w-4" />
        Back to wallet
      </Link>

      <div className="rounded-2xl border border-[#c7d0fc] bg-white p-6 text-center shadow-lg sm:p-8">
        <h1 className="mb-2 text-2xl font-bold">Receive crypto</h1>
        <p className="mb-6 text-sm text-[#6b7280]">
          Choose a network and share the address below. All networks are derived from your recovery phrase.
        </p>

        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {WALLET_NETWORKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setNetworkId(item.id)}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-medium',
                networkId === item.id ? 'bg-[#536CF1] text-white' : 'bg-[#f1f5f9] text-slate-600',
              )}
            >
              {item.name}
            </button>
          ))}
        </div>

        <p className="mb-4 text-sm text-[#374151]">{network.receiveHint}</p>

        {!receiveAddress ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-6 text-sm text-amber-900">
            Unlock your wallet from the dashboard to derive your {network.name} address.
          </div>
        ) : (
          <>
            {qrUrl && (
              <img
                src={qrUrl}
                alt="Wallet QR code"
                className="mx-auto mb-6 h-[220px] w-[220px] rounded-2xl border border-[#e5e7eb] bg-white p-3"
              />
            )}

            <code className="mb-4 block break-all rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4 text-left text-xs text-[#111827]">
              {receiveAddress}
            </code>

            <button
              type="button"
              onClick={() => void copyAddress()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#536CF1] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4558d4]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : `Copy ${network.name} address`}
            </button>
          </>
        )}
      </div>
    </CaseStudyLayout>
  );
};

const ReceivePage: React.FC = () => (
  <RequireCaseStudyWallet>
    <ReceivePageContent />
  </RequireCaseStudyWallet>
);

export default ReceivePage;
