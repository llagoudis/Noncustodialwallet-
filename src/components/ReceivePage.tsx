import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import RequireCaseStudyWallet from './RequireCaseStudyWallet';
import { getCaseStudyWallet } from '../utils/caseStudyWallet';

const ReceivePageContent: React.FC = () => {
  const wallet = getCaseStudyWallet();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = 'Layer2wallet · Receive';
  }, []);

  if (!wallet) return null;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(wallet.address)}`;

  const copyAddress = async () => {
    await navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <CaseStudyLayout>
      <Link to="/wallet" className="mb-4 inline-flex items-center gap-1 text-sm text-[#2297D1] no-underline hover:underline">
        <ArrowLeft className="h-4 w-4" />
        Back to wallet
      </Link>

      <div className="rounded-2xl border border-[#dbeafe] bg-white p-6 text-center shadow-lg sm:p-8">
        <h1 className="mb-2 text-2xl font-bold">Receive crypto</h1>
        <p className="mb-6 text-sm text-[#6b7280]">
          Share this address to receive USDT or USDC on Polygon into your non-custodial wallet.
        </p>

        <img src={qrUrl} alt="Wallet QR code" className="mx-auto mb-6 h-[220px] w-[220px] rounded-2xl border border-[#e5e7eb] bg-white p-3" />

        <code className="mb-4 block break-all rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4 text-left text-xs text-[#111827]">
          {wallet.address}
        </code>

        <button
          type="button"
          onClick={() => void copyAddress()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2297D1] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1d81b2]"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied' : 'Copy address'}
        </button>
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
