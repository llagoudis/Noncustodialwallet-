import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import RequireCaseStudyWallet from './RequireCaseStudyWallet';
import MoonPayWidgetButton from './MoonPay/MoonPayWidgetButton';
import { getCaseStudyWallet } from '../utils/caseStudyWallet';
import { CaseStudyTokenKey, CASE_STUDY_TOKENS } from '../utils/caseStudyCrypto';
import {
  CARD_PROVIDERS,
  PAYMENT_METHODS,
  PaymentMethodId,
  ProviderId,
  getProviderById,
} from '../utils/caseStudyProviders';
import { buildCaseStudyMoonPayParams } from '../utils/caseStudyMoonPayParams';
import { isMoonPayConfigured } from '../utils/moonPayConfig';
import { cn } from '../utils/cn';

const MIN_AMOUNT = 20;
const DEFAULT_AMOUNT = 100;

const BuyCryptoPageContent: React.FC = () => {
  const navigate = useNavigate();
  const wallet = getCaseStudyWallet();

  const [amount, setAmount] = useState(DEFAULT_AMOUNT);
  const [fiat, setFiat] = useState('EUR');
  const [tokenKey, setTokenKey] = useState<CaseStudyTokenKey>('USDT');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [providerId, setProviderId] = useState<ProviderId>('partner_a');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    document.title = 'Layer2wallet · Buy crypto';
  }, []);

  const selectedProvider = getProviderById(providerId);
  const moonPayParams = useMemo(() => {
    if (!wallet?.address) return undefined;
    return buildCaseStudyMoonPayParams(wallet.address, amount, fiat, tokenKey);
  }, [wallet?.address, amount, fiat, tokenKey]);

  if (!wallet) return null;

  const token = CASE_STUDY_TOKENS[tokenKey];
  const canContinueProvider = selectedProvider?.enabled && selectedProvider.integration === 'moonpay';

  const handleSuccess = () => {
    navigate('/success');
  };

  return (
    <CaseStudyLayout>
      <Link to="/wallet" className="mb-4 inline-flex items-center gap-1 text-sm text-[#2297D1] no-underline hover:underline">
        <ArrowLeft className="h-4 w-4" />
        Back to wallet
      </Link>

      <div className="rounded-2xl border border-[#dbeafe] bg-white p-6 shadow-lg sm:p-8">
        <h1 className="mb-2 text-2xl font-bold">Buy crypto</h1>
        <p className="mb-6 text-sm text-[#6b7280]">
          Add crypto to your wallet. Card checkout opens on a secure external payment page.
        </p>

        <div className="mb-6 flex gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={cn(
                'h-1.5 flex-1 rounded-full',
                step >= n ? 'bg-[#2297D1]' : 'bg-[#e5e7eb]',
              )}
            />
          ))}
        </div>

        {step === 1 && (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Pay with</label>
                <select value={fiat} onChange={(e) => setFiat(e.target.value)} className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm">
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Amount</label>
                <input
                  type="number"
                  min={MIN_AMOUNT}
                  value={amount}
                  onChange={(e) => setAmount(Math.max(MIN_AMOUNT, Number(e.target.value) || MIN_AMOUNT))}
                  className="w-full rounded-xl border border-[#d1d5db] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">Receive</label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(CASE_STUDY_TOKENS) as CaseStudyTokenKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTokenKey(key)}
                    className={cn(
                      'rounded-xl border px-4 py-3 text-left text-sm font-semibold',
                      tokenKey === key ? 'border-[#2297D1] bg-[#eff6ff] text-[#1d4ed8]' : 'border-[#e5e7eb] bg-white text-[#374151]',
                    )}
                  >
                    {CASE_STUDY_TOKENS[key].symbol}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
              <p className="mb-1 text-xs text-[#9ca3af]">Summary</p>
              <p className="mb-0 text-lg font-bold text-[#111827]">
                {fiat} {amount.toFixed(2)} → {token.symbol}
              </p>
              <p className="mt-2 mb-0 text-xs text-[#6b7280]">
                Delivered to your wallet: <code>{wallet.address.slice(0, 10)}…</code>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full rounded-xl bg-[#2297D1] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1d81b2]"
            >
              Continue
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <p className="mb-3 text-sm font-semibold text-[#111827]">Select payment method</p>
            <div className="mb-6 space-y-2">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  disabled={!method.enabled}
                  onClick={() => method.enabled && setPaymentMethod(method.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left',
                    paymentMethod === method.id ? 'border-[#2297D1] bg-[#eff6ff]' : 'border-[#e5e7eb] bg-white',
                    !method.enabled && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <div>
                    <p className="mb-0 text-sm font-semibold text-[#111827]">{method.label}</p>
                    <p className="mb-0 text-xs text-[#6b7280]">{method.description}</p>
                  </div>
                  {!method.enabled && <span className="text-[10px] font-medium text-[#9ca3af]">Soon</span>}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className="flex-1 rounded-xl border border-[#d1d5db] px-4 py-3 text-sm font-medium">
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                disabled={paymentMethod !== 'card'}
                className="flex-1 rounded-xl bg-[#2297D1] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1d81b2] disabled:bg-[#9ca3af]"
              >
                Continue
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p className="mb-3 text-sm font-semibold text-[#111827]">Select payment provider</p>
            <div className="mb-6 space-y-2">
              {CARD_PROVIDERS.map((provider) => (
                <button
                  key={provider.id}
                  type="button"
                  disabled={!provider.enabled}
                  onClick={() => provider.enabled && setProviderId(provider.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left',
                    providerId === provider.id ? 'border-[#2297D1] bg-[#eff6ff]' : 'border-[#e5e7eb] bg-white',
                    !provider.enabled && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <div>
                    <p className="mb-0 text-sm font-semibold text-[#111827]">{provider.label}</p>
                    <p className="mb-0 text-xs text-[#6b7280]">{provider.description}</p>
                  </div>
                  {!provider.enabled && <span className="text-[10px] font-medium text-[#9ca3af]">Soon</span>}
                </button>
              ))}
            </div>

            <div className="mb-4 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4 text-sm text-[#374151]">
              You will continue to a secure external checkout to enter card details. Crypto is sent to your wallet
              address after payment completes.
            </div>

            {canContinueProvider ? (
              <MoonPayWidgetButton
                flow="buy"
                label={`Continue with ${selectedProvider?.label ?? 'provider'}`}
                className="inline-flex w-full items-center justify-center rounded-xl bg-[#2297D1] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1d81b2] disabled:opacity-60"
                extraParams={moonPayParams}
                onSuccess={handleSuccess}
              />
            ) : (
              <button type="button" disabled className="w-full rounded-xl bg-[#9ca3af] px-6 py-3 text-sm font-semibold text-white">
                Provider not available
              </button>
            )}

            {!isMoonPayConfigured() && (
              <p className="mt-4 text-sm text-amber-700" role="alert">
                Payment provider is not configured in this environment.
              </p>
            )}

            <button type="button" onClick={() => setStep(2)} className="mt-4 w-full text-sm text-[#6b7280] underline">
              Back
            </button>
          </>
        )}
      </div>
    </CaseStudyLayout>
  );
};

const BuyCryptoPage: React.FC = () => (
  <RequireCaseStudyWallet>
    <BuyCryptoPageContent />
  </RequireCaseStudyWallet>
);

export default BuyCryptoPage;
