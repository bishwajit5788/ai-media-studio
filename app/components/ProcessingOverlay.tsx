'use client';

import { useEffect, useState } from 'react';

interface ProcessingOverlayProps {
  isVisible: boolean;
  /** Called when timed processing completes. Ignored in indeterminate mode. */
  onComplete?: () => void;
  /** Fixed duration in ms. Omit for indeterminate (real API) mode. */
  durationMs?: number;
  /** Override the status text shown under "Processing". */
  statusText?: string;
  /** If true, hides the "mock processing" disclaimer. */
  isRealProcessing?: boolean;
}

const defaultStatusMessages = [
  'Analyzing content...',
  'Detecting regions...',
  'Processing layers...',
  'Applying AI model...',
  'Refining edges...',
  'Finalizing output...',
];

export default function ProcessingOverlay({
  isVisible,
  onComplete,
  durationMs,
  statusText,
  isRealProcessing = false,
}: ProcessingOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [statusIdx, setStatusIdx] = useState(0);
  const isIndeterminate = !durationMs;

  useEffect(() => {
    if (!isVisible) {
      setProgress(0);
      setStatusIdx(0);
      return;
    }

    if (isIndeterminate) {
      // Indeterminate mode: animate progress from 0→90 slowly,
      // never reaching 100 (the caller hides the overlay when done)
      let current = 0;
      const timer = setInterval(() => {
        // Asymptotic approach to 90%
        current += (90 - current) * 0.02;
        setProgress(current);
        setStatusIdx(
          Math.min(
            Math.floor((current / 90) * defaultStatusMessages.length),
            defaultStatusMessages.length - 1,
          ),
        );
      }, 100);

      return () => clearInterval(timer);
    } else {
      // Fixed-duration mode (for mock/timed processing)
      const interval = 50;
      const increment = 100 / (durationMs / interval);
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= 100) {
          current = 100;
          clearInterval(timer);
          if (onComplete) setTimeout(onComplete, 300);
        }
        setProgress(current);
        setStatusIdx(
          Math.min(
            Math.floor((current / 100) * defaultStatusMessages.length),
            defaultStatusMessages.length - 1,
          ),
        );
      }, interval);

      return () => clearInterval(timer);
    }
  }, [isVisible, durationMs, onComplete, isIndeterminate]);

  if (!isVisible) return null;

  const displayStatus = statusText || defaultStatusMessages[statusIdx];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="glass-strong rounded-2xl p-8 sm:p-10 max-w-sm w-full mx-4 text-center">
        {/* Spinning Loader */}
        <div className="relative mx-auto mb-6 h-20 w-20">
          <div className="absolute inset-0 rounded-full border-2 border-purple-500/20" />
          <svg className="absolute inset-0 animate-spin-slow" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="url(#loader-gradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${progress * 2.26} 226`}
              className="transition-all duration-200"
            />
            <defs>
              <linearGradient id="loader-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold gradient-text">
              {isIndeterminate ? '...' : `${Math.round(progress)}%`}
            </span>
          </div>
        </div>

        {/* Status Text */}
        <p className="text-foreground font-medium mb-2">Processing</p>
        <p className="text-sm text-text-secondary animate-fade-in" key={statusIdx}>
          {displayStatus}
        </p>

        {/* Progress Bar */}
        <div className="mt-6 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-200 ease-out ${isIndeterminate ? 'animate-shimmer' : ''}`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {!isRealProcessing && (
          <p className="mt-4 text-xs text-text-muted">
            Mock processing — no real AI is running
          </p>
        )}
      </div>
    </div>
  );
}
