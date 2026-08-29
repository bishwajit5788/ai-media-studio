'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FileUploader from '../../components/FileUploader';
import ProcessingOverlay from '../../components/ProcessingOverlay';
import BgEditorView from '../components/BgEditorView';
import { ProcessingJob } from '@/lib/db';

type Stage = 'upload' | 'processing' | 'result' | 'error';

interface ErrorState {
  message: string;
  canRetry: boolean;
  requiredCredits?: number;
  currentBalance?: number;
}

export default function PhotoBgRemoverPage() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>('upload');
  const [originalSrc, setOriginalSrc] = useState<string | null>(null);
  const [resultSrc, setResultSrc] = useState<string | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [activeJob, setActiveJob] = useState<ProcessingJob | null>(null);
  const [statusMessage, setStatusMessage] = useState('Submitting photo to AI cluster...');

  /** Submit photo to the background removal job API */
  const processFile = useCallback(async (file: File) => {
    setCurrentFile(file);
    setStage('processing');
    setError(null);
    setStatusMessage('Uploading and validating photo...');

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => setOriginalSrc(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('enhanceQuality', 'true');

      const response = await fetch('/api/v1/jobs/photo-bg-remove', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || `Server error (${response.status})`);
      }

      setActiveJob(data.job);
      window.dispatchEvent(new Event('credits-updated'));
    } catch (err: unknown) {
      console.error('[PixelForge] Photo BG removal error:', err);
      setError({
        message: err instanceof Error ? err.message : 'An unexpected error occurred',
        canRetry: true,
      });
      setStage('error');
    }
  }, []);

  // Poll for active job progress until completed or failed
  useEffect(() => {
    if (!activeJob || stage !== 'processing') return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/v1/jobs/${activeJob.id}`);
        if (!res.ok) return;

        const data = await res.json();
        if (data.success && data.job) {
          const updated = data.job as ProcessingJob;
          setStatusMessage(updated.statusMessage || 'Processing neural segmentation...');

          if (updated.status === 'completed') {
            clearInterval(interval);
            setResultSrc(updated.processedFileUrl || null);
            setStage('result');
            window.dispatchEvent(new Event('credits-updated'));
          } else if (updated.status === 'failed') {
            clearInterval(interval);
            setError({
              message: updated.errorMessage || 'AI processing failed',
              canRetry: true,
            });
            setStage('error');
            window.dispatchEvent(new Event('credits-updated'));
          }
        }
      } catch {
        // ignore polling network glitch
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeJob, stage]);

  const handleFileSelect = useCallback((file: File) => {
    processFile(file);
  }, [processFile]);

  const handleRetry = useCallback(() => {
    if (currentFile) {
      processFile(currentFile);
    } else {
      handleReset();
    }
  }, [currentFile, processFile]);

  const handleReset = () => {
    setStage('upload');
    setOriginalSrc(null);
    setResultSrc(null);
    setError(null);
    setCurrentFile(null);
    setActiveJob(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link
            href="/bg-remover"
            className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back
          </Link>
          <div className="h-4 w-px bg-border-subtle" />
          <h1 className="text-xl sm:text-2xl font-bold">
            <span className="gradient-text">Photo</span> BG Remover
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {activeJob && (
            <Link
              href={`/jobs/${activeJob.id}`}
              className="btn-secondary py-1.5 px-3 text-xs font-medium"
            >
              Job Status ↗
            </Link>
          )}
          {(stage === 'result' || stage === 'error') && (
            <button onClick={handleReset} className="btn-ghost text-xs">
              ↻ New Upload
            </button>
          )}
        </div>
      </div>

      {/* Upload Stage */}
      {stage === 'upload' && (
        <div className="max-w-2xl mx-auto animate-fade-in">
          <FileUploader
            accept="image/jpeg,image/png,image/webp"
            label="Drop your photo here"
            sublabel="Supports JPG, PNG, WebP • Max 25MB • 2 Credits"
            onFileSelect={handleFileSelect}
          />
        </div>
      )}

      {/* Processing — live indeterminate overlay */}
      <ProcessingOverlay
        isVisible={stage === 'processing'}
        isRealProcessing={true}
        statusText={statusMessage}
      />

      {/* Error State */}
      {stage === 'error' && error && (
        <div className="max-w-lg mx-auto text-center animate-fade-in">
          <div className="glass rounded-2xl p-8 sm:p-10 border border-red-500/30">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-red-400">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>

            <h2 className="text-lg font-semibold text-foreground mb-2">Processing Failed</h2>
            <p className="text-sm text-text-secondary mb-6 max-w-sm mx-auto">
              {error.message}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {error.canRetry && (
                <button onClick={handleRetry} className="btn-primary flex items-center justify-center gap-2 text-xs">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="23 4 23 10 17 10" />
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                  </svg>
                  Retry Job
                </button>
              )}
              <button onClick={handleReset} className="btn-secondary text-xs">
                Upload Different Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Result Stage — Editor */}
      {stage === 'result' && originalSrc && (
        <div className="animate-fade-in space-y-4">
          <BgEditorView
            originalSrc={originalSrc}
            resultSrc={resultSrc || undefined}
            mediaType="photo"
          />
          {activeJob && (
            <div className="text-center pt-2">
              <Link href={`/jobs/${activeJob.id}`} className="text-xs text-purple-400 hover:text-purple-300 underline">
                View permanent status & specs for Job #{activeJob.id}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
