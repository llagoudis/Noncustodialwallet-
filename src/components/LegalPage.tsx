import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import CaseStudyLayout from './CaseStudyLayout';

const TERMS = `Layer2wallet Wallet — Terms of Service

1. Non-custodial wallet
Wallet keys and recovery phrases are generated and encrypted on your device. Layer2wallet does not custody your private keys or digital assets.

2. Card payments
Card payments are processed by third-party licensed payment providers. Layer2wallet does not collect or store card details.

3. Your responsibility
You are responsible for securing your recovery phrase and wallet password. If you lose them, we cannot recover your wallet.

4. Service
This application is provided for wallet and payment demonstration purposes. Use at your own risk until production systems are fully approved.

5. Contact
For business inquiries regarding Layer2wallet, contact your account representative.`;

const PRIVACY = `Layer2wallet Wallet — Privacy Policy

1. Local storage
We store your username, wallet address, and encrypted recovery phrase locally in your browser. Your recovery phrase is encrypted with your wallet password and is not sent to our servers.

2. Payment providers
When you buy crypto with a card, the selected payment provider's terms and privacy policy apply to payment and identity verification data.

3. No sale of data
We do not sell personal information collected through this application.

4. Removing data
Use "Reset on this device" or clear your browser storage to remove local wallet data.

5. Production systems
The full Layer2wallet merchant platform may collect additional data under separate production terms.`;

const LegalPage: React.FC = () => {
  const location = useLocation();
  const isPrivacy = location.pathname.includes('privacy');
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Service';
  const body = isPrivacy ? PRIVACY : TERMS;

  useEffect(() => {
    document.title = `Layer2wallet · ${title}`;
  }, [title]);

  return (
    <CaseStudyLayout>
      <Link to="/" className="mb-4 inline-block text-sm text-[#2297D1] no-underline hover:underline">
        ← Back to demo
      </Link>
      <article className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm sm:p-8">
        <h1 className="mb-4 text-2xl font-bold">{title}</h1>
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#374151]">{body}</pre>
      </article>
    </CaseStudyLayout>
  );
};

export default LegalPage;
