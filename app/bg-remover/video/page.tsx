'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import FileUploader from '../../components/FileUploader';
import ProcessingOverlay from '../../components/ProcessingOverlay';
import BgEditorView from '../components/BgEditorView';
import { ProcessingJob } from '@/lib/db';

type Stage = 'upload' | 'processing' | 'editor' | 'error';

export default function VideoBgRemoverPage() {
  const [stage, setStage] = useState<Stage>('upload');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [activeJob, setActiveJob] = useState<ProcessingJob | null>(null);
  const [statusMessage, setStatusMessage] = useState('Submitting video to temporal segmentation node...');
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    setVideoFile(file);
    setStage('processing');
    setError(null);
    setStatusMessage('Uploading video & allocating GPU node...');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('enhanceQuality', 'true');

      const response = await fetch('/api/v1/jobs/video-bg-remove', {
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
      console.error('[PixelForge] Video BG removal error:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setStage('error');
    }
  }, []);

  // Poll for active job progress
  useEffect(() => {
    if (!activeJob || stage !== 'processing') return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/v1/jobs/${activeJob.id}`);
        if (!res.ok) return;

        const data = await res.json();
        if (data.success && data.job) {
          const updated = data.job as ProcessingJob;
          setStatusMessage(updated.statusMessage || 'Running neural video matting...');

          if (updated.status === 'completed') {
            clearInterval(interval);
            setStage('editor');
            window.dispatchEvent(new Event('credits-updated'));
          } else if (updated.status === 'failed') {
            clearInterval(interval);
            setError(updated.errorMessage || 'Video background removal failed');
            setStage('error');
            window.dispatchEvent(new Event('credits-updated'));
          }
        }
      } catch {
        // ignore
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [activeJob, stage]);

  const handleReset = () => {
    setStage('upload');
    setVideoFile(null);
    setActiveJob(null);
    setError(null);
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
            <span className="gradient-text">Video</span> BG Remover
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
          {(stage === 'editor' || stage === 'error') && (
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
            accept="video/mp4,video/webm,video/quicktime"
            label="Drop your video here"
            sublabel="Supports MP4, MOV, WebM • Max 100MB • 10 Credits"
            onFileSelect={handleFileSelect}
          />
        </div>
      )}

      {/* Processing Overlay */}
      <ProcessingOverlay
        isVisible={stage === 'processing'}
        isRealProcessing={true}
        statusText={statusMessage}
      />

      {/* Error Stage */}
      {stage === 'error' && error && (
        <div className="max-w-lg mx-auto text-center animate-fade-in">
          <div className="glass rounded-2xl p-8 border border-red-500/30">
            <h3 className="text-lg font-bold text-foreground mb-2">Video Processing Failed</h3>
            <p className="text-sm text-text-secondary mb-6">{error}</p>
            <button onClick={handleReset} className="btn-primary py-2 px-5 text-xs font-semibold">
              Try Another Video
            </button>
          </div>
        </div>
      )}

      {/* Editor Stage */}
      {stage === 'editor' && activeJob && (
        <div className="animate-fade-in space-y-4">
          <BgEditorView
            originalSrc={activeJob.originalFileUrl}
            resultSrc={activeJob.processedFileUrl}
            mediaType="video"
          />
          <div className="text-center pt-2">
            <Link href={`/jobs/${activeJob.id}`} className="text-xs text-purple-400 hover:text-purple-300 underline">
              View permanent video player & status for Job #{activeJob.id}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
