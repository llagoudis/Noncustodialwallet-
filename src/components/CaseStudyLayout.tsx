import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';

interface CaseStudyLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const CaseStudyLayout: React.FC<CaseStudyLayoutProps> = ({ children, className }) => (
  <div className="min-h-screen bg-gradient-to-b from-[#e8f2f8] via-[#f4f6f8] to-[#1a1f26] text-[#111827]">
    <header className="border-b border-white/60 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="text-lg font-bold tracking-tight text-[#2297D1] no-underline">
          Layer2wallet
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm">
          <Link to="/wallet" className="text-[#374151] no-underline hover:text-[#2297D1]">
            My wallet
          </Link>
          <Link to="/terms" className="text-[#6b7280] no-underline hover:text-[#2297D1]">
            Terms
          </Link>
          <Link to="/privacy" className="text-[#6b7280] no-underline hover:text-[#2297D1]">
            Privacy
          </Link>
        </nav>
      </div>
    </header>

    <main className={cn('mx-auto max-w-3xl px-4 py-8 sm:py-10', className)}>{children}</main>

    <footer className="mx-auto max-w-3xl px-4 pb-10 text-center text-xs text-[#9ca3af]">
      Non-custodial wallet · Secure card payments via licensed providers
    </footer>
  </div>
);

export default CaseStudyLayout;
