import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import RequireCaseStudyWallet from './RequireCaseStudyWallet';
import { getCaseStudyWallet } from '../utils/caseStudyWallet';

const BuySuccessPageContent: React.FC = () => {
  const wallet = getCaseStudyWallet();

  useEffect(() => {
    document.title = 'Layer2wallet · Payment complete';
  }, []);

  if (!wallet) return null;

  return (
    <CaseStudyLayout>
      <div className="rounded-2xl border border-[#bbf7d0] bg-white p-8 text-center shadow-lg">
        <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-green-500" />
        <h1 className="mb-2 text-2xl font-bold">Payment submitted</h1>
        <p className="mb-6 text-sm text-[#6b7280]">
          Your card payment is being processed. Crypto will be sent to your non-custodial wallet once the transaction
          completes.
        </p>

        <div className="mb-6 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4 text-left">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Receiving wallet</p>
          <code className="break-all text-xs text-[#111827]">{wallet.address}</code>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/wallet"
            className="rounded-xl bg-[#2297D1] px-6 py-3 text-sm font-semibold text-white no-underline hover:bg-[#1d81b2]"
          >
            Back to wallet
          </Link>
          <a
            href={`https://polygonscan.com/address/${wallet.address}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[#d1d5db] px-6 py-3 text-sm font-semibold text-[#374151] no-underline hover:bg-[#f9fafb]"
          >
            View on Polygonscan
          </a>
        </div>
      </div>
    </CaseStudyLayout>
  );
};

const BuySuccessPage: React.FC = () => (
  <RequireCaseStudyWallet>
    <BuySuccessPageContent />
  </RequireCaseStudyWallet>
);

export default BuySuccessPage;
