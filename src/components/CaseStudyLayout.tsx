import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';
import SiteHeader from './SiteHeader';

interface CaseStudyLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const CaseStudyLayout: React.FC<CaseStudyLayoutProps> = ({ children, className }) => (
  <div className="flex min-h-screen flex-col bg-[#f8fafc] text-slate-900">
    <SiteHeader />

    <main className={cn('mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8', className)}>
      {children}
    </main>

    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <p className="mb-0 text-center text-xs text-slate-400 sm:text-left">
          Non-custodial wallet · Secure card payments via licensed providers
        </p>
        <nav className="flex gap-4 text-xs">
          <Link to="/terms" className="text-slate-500 no-underline hover:text-[#536CF1]">
            Terms
          </Link>
          <Link to="/privacy" className="text-slate-500 no-underline hover:text-[#536CF1]">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  </div>
);

export default CaseStudyLayout;
