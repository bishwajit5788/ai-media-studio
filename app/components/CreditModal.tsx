'use client';

import { useState } from 'react';

interface CreditModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  onCreditsUpdated: (newBalance: number) => void;
}

export default function CreditModal({
  isOpen,
  onClose,
  currentBalance,
  onCreditsUpdated,
}: CreditModalProps) {
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleTopup = async (amount: number) => {
    setLoading(true);
    setSuccessMsg('');
    try {
      const res = await fetch('/api/v1/user/credits/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (data.success) {
        onCreditsUpdated(data.newBalance);
        setSuccessMsg(`Added +${amount} credits successfully!`);
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err) {
      console.error('Failed to topup:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
      <div className="glass-strong rounded-2xl p-6 sm:p-8 max-w-lg w-full relative border border-purple-500/30 glow-purple">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-white p-1 rounded-lg transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Studio Credit Balance</h2>
            <p className="text-xs text-text-muted">AI processing credits for your workspace</p>
          </div>
        </div>

        {/* Current Balance Card */}
        <div className="gradient-border rounded-xl bg-purple-500/10 p-5 mb-6 text-center">
          <span className="text-xs text-purple-300 font-medium uppercase tracking-wider">Available Credits</span>
          <div className="text-4xl font-extrabold gradient-text my-1">{currentBalance}</div>
          <p className="text-xs text-text-muted">Credits automatically deduct when creating jobs and auto-refund on failed tasks</p>
        </div>

        {successMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs text-center font-medium animate-fade-in">
            ✓ {successMsg}
          </div>
        )}

        {/* Pricing Breakdown */}
        <div className="space-y-2 mb-6">
          <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">Usage Rates</span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-border-subtle flex justify-between">
              <span className="text-text-secondary">Photo BG Removal</span>
              <span className="font-semibold text-purple-400">2 credits</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-border-subtle flex justify-between">
              <span className="text-text-secondary">Photo Enhancement</span>
              <span className="font-semibold text-purple-400">3–5 credits</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-border-subtle flex justify-between">
              <span className="text-text-secondary">Video BG Removal</span>
              <span className="font-semibold text-blue-400">10 credits</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-border-subtle flex justify-between">
              <span className="text-text-secondary">Video Enhancement</span>
              <span className="font-semibold text-blue-400">15–25 credits</span>
            </div>
          </div>
        </div>

        {/* Instant Free Faucet Top-up */}
        <div className="space-y-3">
          <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">Test Credit Faucet</span>
          <div className="flex gap-3">
            <button
              onClick={() => handleTopup(50)}
              disabled={loading}
              className="btn-primary flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              {loading ? 'Adding...' : '+50 Free Credits'}
            </button>
            <button
              onClick={() => handleTopup(200)}
              disabled={loading}
              className="btn-secondary flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              {loading ? 'Adding...' : '+200 Pro Pack'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
