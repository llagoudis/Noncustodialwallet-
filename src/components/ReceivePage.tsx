import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import CaseStudyLayout from './CaseStudyLayout';
import RequireCaseStudyWallet from './RequireCaseStudyWallet';
import { CaseStudyWallet, getCaseStudyWallet } from '../utils/caseStudyWallet';
import { getWalletChainAddresses } from '../utils/caseStudyCrypto';
import {
  ReceiveAssetId,
  getReceiveAsset,
  groupReceiveAssetsByNetwork,
  receiveAssetHint,
  resolveReceiveAddress,
} from '../utils/receiveAssets';
import { WALLET_NETWORKS, NetworkId } from '../utils/walletNetworks';
import { getSessionMnemonic } from '../utils/caseStudySession';
import { cn } from '../utils/cn';

const ReceivePageContent: React.FC = () => {
  const [wallet] = useState<CaseStudyWallet | null>(() => getCaseStudyWallet());
  const [assetId, setAssetId] = useState<ReceiveAssetId>('usdt-polygon');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = 'Layer2wallet · Receive';
  }, []);

  const chainAddresses = useMemo(() => {
    if (!wallet) return null;
    return getWalletChainAddresses(wallet, getSessionMnemonic());
  }, [wallet]);

  if (!wallet || !chainAddresses) return null;

  const asset = getReceiveAsset(assetId);
  const network = WALLET_NETWORKS.find((n) => n.id === asset.networkId)!;
  const receiveAddress = resolveReceiveAddress(asset, chainAddresses);
  const grouped = groupReceiveAssetsByNetwork();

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

      <div className="rounded-2xl border border-[#c7d0fc] bg-white p-6 shadow-lg sm:p-8">
        <h1 className="mb-2 text-2xl font-bold">Receive crypto</h1>
        <p className="mb-6 text-sm text-[#6b7280]">
          Choose the asset and network you want to receive. Always double-check the network before sending.
        </p>

        <div className="mb-6 space-y-4">
          {WALLET_NETWORKS.map((net) => {
            const assets = grouped.get(net.id as NetworkId) ?? [];
            if (assets.length === 0) return null;

            return (
              <div key={net.id}>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: net.accent }} />
                  <p className="mb-0 text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
                    {net.name}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {assets.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAssetId(item.id)}
                      className={cn(
                        'rounded-xl border px-3 py-3 text-left transition-colors',
                        assetId === item.id
                          ? 'border-[#536CF1] bg-[#eff1fe]'
                          : 'border-[#e5e7eb] bg-white hover:border-[#c7d0fc]',
                      )}
                    >
                      <p
                        className={cn(
                          'mb-0 text-sm font-semibold',
                          assetId === item.id ? 'text-[#536CF1]' : 'text-[#111827]',
                        )}
                      >
                        {item.symbol}
                      </p>
                      <p className="mb-0 text-[10px] text-[#6b7280]">{item.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mb-4 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3 text-left text-sm text-[#374151]">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
            Receiving {asset.symbol} on {network.name}
          </p>
          <p className="mb-0 text-xs text-[#6b7280]">{receiveAssetHint(asset)}</p>
        </div>

        {!receiveAddress ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-6 text-center text-sm text-amber-900">
            Unlock your wallet from the dashboard to derive your {network.name} address.
          </div>
        ) : (
          <div className="text-center">
            {qrUrl && (
              <img
                src={qrUrl}
                alt={`${asset.symbol} receive QR code`}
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
              {copied ? 'Copied' : `Copy ${asset.symbol} address`}
            </button>
          </div>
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
