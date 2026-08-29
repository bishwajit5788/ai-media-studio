'use client';

import { use, useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { ProcessingJob } from '@/lib/db';

export default function JobStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const jobId = resolvedParams.id;

  const [job, setJob] = useState<ProcessingJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sliderPos, setSliderPos] = useState(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [bgMode, setBgMode] = useState<'transparent' | 'color' | 'gradient'>('transparent');
  const [bgColor, setBgColor] = useState('#0f0f23');

  // Video sync playback refs
  const origVideoRef = useRef<HTMLVideoElement>(null);
  const procVideoRef = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Poll for job updates
  useEffect(() => {
    let interval: NodeJS.Timeout;

    const fetchJob = async () => {
      try {
        const res = await fetch(`/api/v1/jobs/${jobId}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || `Failed to load job (HTTP ${res.status})`);
        }
        const data = await res.json();
        if (data.success && data.job) {
          setJob(data.job);
          // If finished or failed, stop polling
          if (data.job.status === 'completed' || data.job.status === 'failed') {
            clearInterval(interval);
            // trigger global credit balance refresh
            window.dispatchEvent(new Event('credits-updated'));
          }
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Error fetching job');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
    interval = setInterval(fetchJob, 1500);

    return () => clearInterval(interval);
  }, [jobId]);

  // Video synchronization
  const toggleVideoPlay = () => {
    if (!origVideoRef.current || !procVideoRef.current) return;
    if (isVideoPlaying) {
      origVideoRef.current.pause();
      procVideoRef.current.pause();
      setIsVideoPlaying(false);
    } else {
      origVideoRef.current.play();
      procVideoRef.current.play();
      setIsVideoPlaying(true);
    }
  };

  const handleSliderMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingSlider) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  };

  if (loading && !job) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 h-12 w-12 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />
        <p className="text-text-secondary text-sm">Loading job status...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass rounded-2xl p-8 border border-red-500/30">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Job Not Found</h2>
          <p className="text-sm text-text-secondary mb-6">{error || 'Could not locate the requested processing job.'}</p>
          <Link href="/jobs" className="btn-primary inline-flex items-center gap-2">
            ← View All Jobs
          </Link>
        </div>
      </div>
    );
  }

  const isPhoto = job.type.includes('photo');
  const isCompleted = job.status === 'completed';
  const isFailed = job.status === 'failed';
  const isRunning = job.status === 'queued' || job.status === 'processing';

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb / Nav */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Link href="/jobs" className="btn-ghost flex items-center gap-1.5 text-xs">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to Jobs
          </Link>
          <span className="text-border-subtle">/</span>
          <span className="text-xs font-mono text-text-muted">{job.id}</span>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          {job.status === 'queued' && (
            <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-center gap-1.5 animate-pulse">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Queued in Cluster
            </span>
          )}
          {job.status === 'processing' && (
            <span className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/40 text-purple-300 text-xs font-medium flex items-center gap-1.5 animate-pulse">
              <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-spin" />
              Processing ({job.progress}%)
            </span>
          )}
          {job.status === 'completed' && (
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-1.5 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Completed
            </span>
          )}
          {job.status === 'failed' && (
            <span className="px-3 py-1 rounded-full bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-medium flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
              Failed
            </span>
          )}
        </div>
      </div>

      {/* Main Status Header */}
      <div className="glass rounded-2xl p-6 sm:p-8 mb-8 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-400">
                {job.type.replace(/_/g, ' ')}
              </span>
              <span className="text-xs text-text-muted">• {new Date(job.createdAt).toLocaleTimeString()}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
              {job.originalFileName}
            </h1>
            <p className="text-sm text-text-secondary">
              Engine: <span className="text-purple-300 font-medium">{job.providerName}</span>
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {isCompleted && (
              <a
                href={`/api/v1/jobs/${job.id}/download?target=processed`}
                download
                className="btn-primary py-2.5 px-5 text-sm font-semibold flex items-center gap-2"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download Result
              </a>
            )}
            <Link
              href={isPhoto ? '/bg-remover/photo' : '/enhancer'}
              className="btn-secondary py-2.5 px-4 text-sm font-medium"
            >
              + New Job
            </Link>
          </div>
        </div>

        {/* Live Progress Bar if Running */}
        {isRunning && (
          <div className="mt-6 pt-6 border-t border-border-subtle">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="text-purple-300 font-medium flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-purple-400 animate-ping" />
                {job.statusMessage}
              </span>
              <span className="text-text-muted font-mono">{job.progress}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 transition-all duration-300 ease-out"
                style={{ width: `${job.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Failure Notice */}
        {isFailed && (
          <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs">
            <div className="font-semibold mb-1">Reason for Failure:</div>
            <div>{job.errorMessage || 'An error occurred during inference execution.'}</div>
            {job.refunded && (
              <div className="mt-2 text-emerald-400 font-medium">
                ✓ {job.creditCost} credits have been automatically refunded back to your account.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Media Comparison / Preview Section */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 mb-8">
        {/* Left Column: Visual Output */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
              {isCompleted ? 'Interactive Comparison' : 'Input Media'}
            </h3>

            {/* Background picker if photo BG removal completed */}
            {isCompleted && isPhoto && job.type === 'photo_bg_remove' && (
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => setBgMode('transparent')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${bgMode === 'transparent' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'text-text-muted hover:text-white'}`}
                >
                  Transparency
                </button>
                <button
                  onClick={() => setBgMode('color')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${bgMode === 'color' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'text-text-muted hover:text-white'}`}
                >
                  Color
                </button>
                {bgMode === 'color' && (
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-6 w-6 rounded border-0 cursor-pointer bg-transparent"
                  />
                )}
              </div>
            )}
          </div>

          {/* Photo Comparison View */}
          {isPhoto ? (
            <div
              className="relative rounded-2xl overflow-hidden border border-border-subtle bg-[#0a0a18] select-none"
              style={{ aspectRatio: '16/10' }}
              onMouseDown={() => isCompleted && setIsDraggingSlider(true)}
              onMouseUp={() => setIsDraggingSlider(false)}
              onMouseLeave={() => setIsDraggingSlider(false)}
              onMouseMove={handleSliderMove}
            >
              {/* Processed (Full Background) */}
              <div className="absolute inset-0">
                {job.type === 'photo_bg_remove' ? (
                  bgMode === 'transparent' ? (
                    <div className="absolute inset-0 checkerboard" />
                  ) : (
                    <div className="absolute inset-0" style={{ backgroundColor: bgColor }} />
                  )
                ) : null}

                {/* Processed Image or Original while running */}
                <img
                  src={isCompleted && job.processedFileUrl ? job.processedFileUrl : job.originalFileUrl}
                  alt="Processed"
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Original Layer (Clipped) if Completed */}
              {isCompleted && (
                <div
                  className="absolute inset-0 overflow-hidden cursor-col-resize"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <div className="absolute inset-0 bg-[#06060f]" />
                  <img
                    src={job.originalFileUrl}
                    alt="Original"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              {/* Slider Divider */}
              {isCompleted && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white/80 z-10 cursor-col-resize"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-9 w-9 rounded-full bg-white/10 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-lg">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                      <path d="M8 6l-4 6 4 6" /><path d="M16 6l4 6-4 6" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Badges */}
              <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[11px] text-white/80 font-medium">
                {isCompleted ? 'Original' : 'Input Preview'}
              </div>
              {isCompleted && (
                <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-md bg-purple-950/80 border border-purple-500/30 backdrop-blur-md text-[11px] text-purple-200 font-medium">
                  Processed ({job.parameters?.preset || job.parameters?.scale || 'AI Cutout'})
                </div>
              )}
            </div>
          ) : (
            /* Video Synchronized Comparison View */
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Original Video */}
                <div className="space-y-1.5">
                  <span className="text-xs text-text-muted font-medium">Original Source</span>
                  <div className="rounded-xl overflow-hidden border border-border-subtle bg-black aspect-video relative">
                    <video
                      ref={origVideoRef}
                      src={job.originalFileUrl}
                      className="w-full h-full object-contain"
                      playsInline
                      loop
                      muted
                    />
                  </div>
                </div>

                {/* Enhanced Video */}
                <div className="space-y-1.5">
                  <span className="text-xs text-purple-300 font-medium">
                    {isCompleted ? 'Enhanced Output' : 'Processing Output...'}
                  </span>
                  <div className="rounded-xl overflow-hidden border border-purple-500/30 bg-black aspect-video relative flex items-center justify-center">
                    {isCompleted && job.processedFileUrl ? (
                      <video
                        ref={procVideoRef}
                        src={job.processedFileUrl}
                        className="w-full h-full object-contain"
                        playsInline
                        loop
                      />
                    ) : (
                      <div className="text-center p-4">
                        <div className="mx-auto mb-2 h-8 w-8 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />
                        <p className="text-xs text-text-muted">{job.statusMessage}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Synchronized Play Controls */}
              {isCompleted && (
                <div className="flex justify-center pt-2">
                  <button
                    onClick={toggleVideoPlay}
                    className="btn-secondary py-2 px-6 rounded-full flex items-center gap-2 text-xs font-semibold"
                  >
                    {isVideoPlaying ? (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
                        Pause Synchronized Playback
                      </>
                    ) : (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                        Play Both Videos Together
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Parameters & Metadata Specs */}
        <div className="space-y-5">
          <div className="glass rounded-xl p-5 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">Job Specs</h4>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                <span className="text-text-muted">Job ID</span>
                <span className="font-mono text-purple-300">{job.id.substring(0, 14)}...</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                <span className="text-text-muted">Credits Used</span>
                <span className="font-semibold text-amber-300">{job.creditCost} Credits</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                <span className="text-text-muted">File Size</span>
                <span className="text-text-secondary">{(job.originalFileSize / 1024 / 1024).toFixed(2)} MB</span>
              </div>
              {job.parameters?.preset && (
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-text-muted">Preset</span>
                  <span className="text-text-secondary">{String(job.parameters.preset)}</span>
                </div>
              )}
              {job.parameters?.scale && (
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-text-muted">Upscale Factor</span>
                  <span className="text-text-secondary">{String(job.parameters.scale)}</span>
                </div>
              )}
              {job.parameters?.resolution && (
                <div className="flex justify-between py-1.5 border-b border-white/[0.04]">
                  <span className="text-text-muted">Target Resolution</span>
                  <span className="text-text-secondary">{String(job.parameters.resolution)}</span>
                </div>
              )}
              <div className="flex justify-between py-1.5">
                <span className="text-text-muted">Started</span>
                <span className="text-text-secondary">
                  {job.startedAt ? new Date(job.startedAt).toLocaleTimeString() : 'Queued'}
                </span>
              </div>
            </div>
          </div>

          {/* Download & Storage Links */}
          <div className="space-y-2.5">
            {isCompleted && (
              <>
                <a
                  href={`/api/v1/jobs/${job.id}/download?target=processed`}
                  download
                  className="btn-primary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                  Download Output ({isPhoto ? 'PNG' : 'MP4'})
                </a>

                <a
                  href={`/api/v1/jobs/${job.id}/download?target=original`}
                  download
                  className="btn-secondary w-full py-2 text-xs font-medium flex items-center justify-center gap-2 text-text-muted hover:text-white"
                >
                  Download Original Source
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
