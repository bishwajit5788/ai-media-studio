'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CreditModal from './CreditModal';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [credits, setCredits] = useState<number | null>(null);
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);

  const fetchCredits = async () => {
    try {
      const res = await fetch('/api/v1/user/profile');
      if (res.ok) {
        const data = await res.json();
        if (data?.user?.creditsBalance !== undefined) {
          setCredits(data.user.creditsBalance);
        }
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchCredits();
    // Periodic refresh
    const interval = setInterval(fetchCredits, 10000);
    const handleCreditUpdate = () => fetchCredits();
    window.addEventListener('credits-updated', handleCreditUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('credits-updated', handleCreditUpdate);
    };
  }, []);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 transition-transform duration-300 group-hover:scale-110">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-tight">
                <span className="gradient-text">Pixel</span>
                <span className="text-foreground">Forge</span>
                <span className="text-text-muted ml-1 text-sm font-medium">AI</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-3">
              <Link href="/jobs" className="btn-ghost flex items-center gap-1.5 text-xs font-medium">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
                My Jobs
              </Link>

              {/* Credits Pill */}
              <button
                onClick={() => setIsCreditModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 hover:border-purple-400 hover:bg-purple-500/20 transition-all text-xs font-medium text-purple-300 cursor-pointer shadow-[0_0_12px_rgba(139,92,246,0.15)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                <span>{credits !== null ? `${credits} Credits` : 'Credits'}</span>
                <span className="text-[10px] text-purple-400/80 bg-purple-500/20 rounded px-1">+</span>
              </button>

              <Link href="/pricing" className="btn-ghost text-xs">
                Pricing
              </Link>
              <Link href="/get-started" className="btn-primary text-xs ml-1 py-2 px-4">
                Launch Studio
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={() => setIsCreditModalOpen(true)}
                className="px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-xs font-medium text-purple-300"
              >
                {credits !== null ? `${credits} Cr` : 'Credits'}
              </button>

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="flex flex-col gap-1.5 p-2 rounded-lg transition-colors hover:bg-white/5"
                aria-label="Toggle menu"
              >
                <span className={`block h-0.5 w-5 bg-text-secondary transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-2' : ''}`} />
                <span className={`block h-0.5 w-5 bg-text-secondary transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''}`} />
                <span className={`block h-0.5 w-5 bg-text-secondary transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${mobileOpen ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-4 pb-4 pt-2 flex flex-col gap-1 border-t border-border-subtle">
            <Link href="/jobs" className="btn-ghost text-left py-2.5 text-sm" onClick={() => setMobileOpen(false)}>
              My Jobs History
            </Link>
            <Link href="/bg-remover" className="btn-ghost text-left py-2.5 text-sm" onClick={() => setMobileOpen(false)}>
              BG Remover
            </Link>
            <Link href="/enhancer" className="btn-ghost text-left py-2.5 text-sm" onClick={() => setMobileOpen(false)}>
              AI Enhancer
            </Link>
            <Link href="/pricing" className="btn-ghost text-left py-2.5 text-sm" onClick={() => setMobileOpen(false)}>
              Pricing Plans
            </Link>
          </div>
        </div>
      </nav>

      {/* Credit Topup / Balance Modal */}
      <CreditModal
        isOpen={isCreditModalOpen}
        onClose={() => setIsCreditModalOpen(false)}
        currentBalance={credits ?? 0}
        onCreditsUpdated={(newBal) => {
          setCredits(newBal);
          window.dispatchEvent(new Event('credits-updated'));
        }}
      />
    </>
  );
}
