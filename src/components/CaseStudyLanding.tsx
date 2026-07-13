import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Wallet, CreditCard, Send } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import { getCaseStudyWallet } from '../utils/caseStudyWallet';

const CaseStudyLanding: React.FC = () => {
  const navigate = useNavigate();
  const existing = getCaseStudyWallet();

  useEffect(() => {
    document.title = 'Layer2wallet · Non-custodial Wallet';
  }, []);

  return (
    <CaseStudyLayout>
      <div className="overflow-hidden rounded-2xl border border-[#c7d0fc] bg-white shadow-lg">
        <div className="bg-gradient-to-r from-[#536CF1] to-[#4558d4] px-6 py-10 text-white sm:px-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/80">Layer2wallet</p>
          <h1 className="mb-3 text-3xl font-bold leading-tight sm:text-4xl">
            Your non-custodial crypto wallet
          </h1>
          <p className="mb-0 max-w-xl text-sm text-white/90 sm:text-base">
            Create a wallet, hold your recovery phrase, buy crypto with card, and send withdrawals — we never custody
            your keys or funds.
          </p>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4 sm:p-8">
          <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <Wallet className="mb-2 h-6 w-6 text-[#536CF1]" />
            <h2 className="text-sm font-bold">Create wallet</h2>
            <p className="mb-0 text-xs text-[#6b7280]">Username + recovery phrase. Keys stay with you.</p>
          </div>
          <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <CreditCard className="mb-2 h-6 w-6 text-[#536CF1]" />
            <h2 className="text-sm font-bold">Buy</h2>
            <p className="mb-0 text-xs text-[#6b7280]">Card checkout via external payment provider.</p>
          </div>
          <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <Send className="mb-2 h-6 w-6 text-[#536CF1]" />
            <h2 className="text-sm font-bold">Send</h2>
            <p className="mb-0 text-xs text-[#6b7280]">Withdraw crypto signed locally with your phrase.</p>
          </div>
          <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <Shield className="mb-2 h-6 w-6 text-[#536CF1]" />
            <h2 className="text-sm font-bold">Non-custodial</h2>
            <p className="mb-0 text-xs text-[#6b7280]">We do not hold your seed phrase or private keys.</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#e5e7eb] px-6 py-6 sm:flex-row sm:px-8">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#536CF1] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4558d4]"
            onClick={() => navigate(existing ? '/wallet' : '/create-wallet')}
          >
            {existing ? 'Open my wallet' : 'Create wallet'}
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            to="/import-wallet"
            className="inline-flex items-center justify-center rounded-xl border border-[#536CF1] px-6 py-3 text-sm font-semibold text-[#536CF1] no-underline hover:bg-[#eff1fe]"
          >
            Import wallet
          </Link>
          {/* <button
            type="button"
            className="inline-flex items-center justify-center rounded-xl border border-[#536CF1] px-6 py-3 text-sm font-semibold text-[#536CF1] transition hover:bg-[#eff1fe]"
            onClick={() => navigate(existing ? '/wallet' : '/import-wallet')}
          >
            Login
          </button> */}
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-[#6b7280]">
        By using this app you agree to our{' '}
        <Link to="/terms" className="text-[#536CF1]">Terms</Link>
        {' '}and{' '}
        <Link to="/privacy" className="text-[#536CF1]">Privacy Policy</Link>.
      </p>
    </CaseStudyLayout>
  );
};

export default CaseStudyLanding;
