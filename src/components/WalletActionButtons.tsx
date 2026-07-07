import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, CreditCard } from 'lucide-react';
import { cn } from '../utils/cn';

interface WalletActionButtonsProps {
  className?: string;
}

const WalletActionButtons: React.FC<WalletActionButtonsProps> = ({ className }) => (
  <div className={cn('grid grid-cols-3 gap-3', className)}>
    <Link
      to="/buy"
      className="flex flex-col items-center gap-2 rounded-2xl border border-[#e5e7eb] bg-white px-3 py-4 text-center no-underline shadow-sm transition hover:border-[#2297D1] hover:bg-[#f8fbff]"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eff6ff] text-[#2297D1]">
        <CreditCard className="h-5 w-5" />
      </span>
      <span className="text-sm font-semibold text-[#111827]">Buy</span>
    </Link>

    <Link
      to="/send"
      className="flex flex-col items-center gap-2 rounded-2xl border border-[#e5e7eb] bg-white px-3 py-4 text-center no-underline shadow-sm transition hover:border-[#2297D1] hover:bg-[#f8fbff]"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eff6ff] text-[#2297D1]">
        <ArrowUpRight className="h-5 w-5" />
      </span>
      <span className="text-sm font-semibold text-[#111827]">Send</span>
    </Link>

    <Link
      to="/receive"
      className="flex flex-col items-center gap-2 rounded-2xl border border-[#e5e7eb] bg-white px-3 py-4 text-center no-underline shadow-sm transition hover:border-[#2297D1] hover:bg-[#f8fbff]"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eff6ff] text-[#2297D1]">
        <ArrowDownLeft className="h-5 w-5" />
      </span>
      <span className="text-sm font-semibold text-[#111827]">Receive</span>
    </Link>
  </div>
);

export default WalletActionButtons;
