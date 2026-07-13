import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Wallet, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { clearCaseStudyWallet, getCaseStudyWallet } from '../utils/caseStudyWallet';

const navItems = [
  { label: 'My wallet', to: '/wallet' },
  { label: 'Terms', to: '/terms' },
  { label: 'Privacy', to: '/privacy' },
] as const;

const SiteHeader: React.FC = () => {
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const existing = getCaseStudyWallet();

  const onLogout = () => {
    clearCaseStudyWallet();
    setOpen(false);
    navigate('/create-wallet');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
     <div className="mx-auto flex h-[72px] max-w-6xl items-center px-4 sm:px-6 lg:px-8">
  {/* Logo */}
  <Link
    to="/"
    className="flex shrink-0 items-center gap-2.5 no-underline"
    aria-label="Layer2Wallet home"
  >
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#536CF1] text-white sm:h-10 sm:w-10">
      <Wallet className="h-5 w-5" strokeWidth={2} />
    </span>
    <span className="text-lg font-bold tracking-tight text-slate-900">Layer2Wallet</span>
  </Link>

  {/* Right side */}
  <div className="ml-auto hidden items-center gap-6 md:flex">
    <nav className="flex items-center gap-1 lg:gap-2">
      {navItems.map((item) => (
        <NavLink
          key={item.label}
          to={item.to}
          className={({ isActive }) =>
            cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "text-slate-900"
                : "text-slate-500 hover:text-slate-900"
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>

    {existing && (
      <button
        type="button"
        onClick={onLogout}
        className="inline-flex h-10 items-center justify-center rounded-full border border-[#c7d0fc] px-5 text-sm font-semibold text-[#536CF1] hover:bg-[#eff1fe]"
      >
        Logout
      </button>
    )}
  </div>

  {/* Mobile menu button */}
  <button
    type="button"
    className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#536CF1] hover:bg-[#536CF1]/10 md:hidden"
    onClick={() => setOpen((v) => !v)}
  >
    {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
  </button>
</div>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 no-underline hover:bg-slate-50"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {existing && (
              <div className="mt-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#c7d0fc] px-5 text-sm font-semibold text-[#536CF1] hover:bg-[#eff1fe]"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default SiteHeader;
