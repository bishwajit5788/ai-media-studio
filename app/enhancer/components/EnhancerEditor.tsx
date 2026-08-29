'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import PresetSelector, { Preset } from '../../components/PresetSelector';
import SliderControl from '../../components/SliderControl';
import ToggleSwitch from '../../components/ToggleSwitch';
import ProcessingOverlay from '../../components/ProcessingOverlay';
import { ProcessingJob } from '@/lib/db';

const photoPresets: Preset[] = [
  { id: 'Human Portrait', label: 'Human Portrait', icon: 'portrait' },
  { id: 'Product', label: 'Product', icon: 'product' },
  { id: 'Anime', label: 'Anime', icon: 'anime' },
  { id: 'Cartoon', label: 'Cartoon', icon: 'cartoon' },
  { id: 'Landscape', label: 'Landscape', icon: 'landscape' },
  { id: 'Old Photo', label: 'Old Photo', icon: 'oldphoto' },
  { id: 'Low Light', label: 'Low Light', icon: 'lowlight' },
  { id: 'Cinematic', label: 'Cinematic', icon: 'cinematic' },
  { id: 'Creative Sci-Fi', label: 'Creative Sci-Fi', icon: 'scifi' },
];

const videoPresets: Preset[] = [
  { id: 'Human', label: 'Human Portrait', icon: 'portrait' },
  { id: 'Product', label: 'Product', icon: 'product' },
  { id: 'Anime', label: 'Anime (Beta)', icon: 'anime' },
  { id: 'Cartoon', label: 'Cartoon (Beta)', icon: 'cartoon' },
  { id: 'Old Footage', label: 'Old Footage', icon: 'oldphoto' },
  { id: 'Low Light', label: 'Low Light (Nyx)', icon: 'lowlight' },
  { id: 'Cinematic', label: 'Cinematic', icon: 'cinematic' },
];

const scaleOptions = ['2x', '4x', '6x', '8x', '10x'];
const videoResolutions = [
  { id: '720p', label: '720p HD', credits: 15, available: true },
  { id: '1080p', label: '1080p FHD', credits: 25, available: true },
  { id: '2k', label: '2K QHD', credits: 45, available: false },
  { id: '4k', label: '4K Ultra', credits: 60, available: false },
];

interface EnhancerEditorProps {
  file: File;
  mediaSrc: string;
  mediaType: 'image' | 'video';
}

export default function EnhancerEditor({ file, mediaSrc, mediaType }: EnhancerEditorProps) {
  const isVideo = mediaType === 'video';

  // State
  const [selectedPreset, setSelectedPreset] = useState(isVideo ? 'Human' : 'Human Portrait');
  const [scale, setScale] = useState('4x');
  const [resolution, setResolution] = useState<'720p' | '1080p' | '2k' | '4k'>('1080p');
  const [preserveAudio, setPreserveAudio] = useState(true);
  const [denoise, setDenoise] = useState(30);
  const [sharpness, setSharpness] = useState(50);
  const [faceRecovery, setFaceRecovery] = useState(70);
  const [outputQuality, setOutputQuality] = useState(90);
  const [faceRecoveryEnabled, setFaceRecoveryEnabled] = useState(true);

  // Job & Execution State
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Submitting to AI cluster...');
  const [activeJob, setActiveJob] = useState<ProcessingJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  // Video refs
  const origVideoRef = useRef<HTMLVideoElement>(null);
  const procVideoRef = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Calculate dynamic credit cost
  const calculatedCredits = isVideo
    ? resolution === '1080p' ? 25 : 15
    : (scale === '8x' || scale === '10x') ? 5 : 3;

  // Submit Enhancement Job
  const handleProcess = useCallback(async () => {
    setIsProcessing(true);
    setError(null);
    setStatusMessage(`Submitting ${isVideo ? 'video' : 'photo'} to enhancement cluster...`);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('preset', selectedPreset);

      if (isVideo) {
        formData.append('resolution', resolution);
        formData.append('scale', scale);
        formData.append('preserveAudio', preserveAudio ? 'true' : 'false');
      } else {
        formData.append('scale', scale);
        formData.append('denoise', denoise.toString());
        formData.append('sharpness', sharpness.toString());
        formData.append('faceRecovery', faceRecoveryEnabled ? 'true' : 'false');
        formData.append('faceRecoveryStrength', faceRecovery.toString());
        formData.append('outputQuality', outputQuality.toString());
      }

      const endpoint = isVideo ? '/api/v1/jobs/video-enhance' : '/api/v1/jobs/photo-enhance';
      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      setActiveJob(data.job);
      window.dispatchEvent(new Event('credits-updated'));
    } catch (err: unknown) {
      console.error('[PixelForge Enhance Error]:', err);
      setError(err instanceof Error ? err.message : 'Processing initiation failed');
      setIsProcessing(false);
    }
  }, [file, isVideo, selectedPreset, resolution, scale, preserveAudio, denoise, sharpness, faceRecoveryEnabled, faceRecovery, outputQuality]);

  // Poll for Active Job Progress
  useEffect(() => {
    if (!activeJob || !isProcessing) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/v1/jobs/${activeJob.id}`);
        if (!res.ok) return;

        const data = await res.json();
        if (data.success && data.job) {
          const updated = data.job as ProcessingJob;
          setActiveJob(updated);
          setStatusMessage(updated.statusMessage || 'Running model engine...');

          if (updated.status === 'completed') {
            clearInterval(interval);
            setIsProcessing(false);
            window.dispatchEvent(new Event('credits-updated'));
          } else if (updated.status === 'failed') {
            clearInterval(interval);
            setIsProcessing(false);
            setError(updated.errorMessage || 'AI Enhancement failed');
            window.dispatchEvent(new Event('credits-updated'));
          }
        }
      } catch {
        // ignore polling glitch
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [activeJob, isProcessing]);

  // Video Synchronized Controls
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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  };

  const isCompleted = activeJob?.status === 'completed';

  return (
    <>
      <ProcessingOverlay
        isVisible={isProcessing}
        isRealProcessing={true}
        statusText={statusMessage}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* Left Column: Preview Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              {isCompleted ? 'Enhanced Before / After' : 'Media Viewport'}
            </span>
            {isCompleted && !isVideo && (
              <span className="text-xs text-purple-400">Drag slider to inspect details</span>
            )}
            {activeJob && (
              <Link href={`/jobs/${activeJob.id}`} className="text-xs text-purple-400 hover:text-purple-300 underline">
                Job #{activeJob.id.substring(0, 10)} ↗
              </Link>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex justify-between items-center">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="text-red-400 hover:text-white font-bold ml-2">✕</button>
            </div>
          )}

          {/* Photo Preview & Comparison */}
          {!isVideo ? (
            <div
              className="relative rounded-2xl overflow-hidden border border-border-subtle bg-[#0a0a18] select-none"
              style={{ aspectRatio: '16/10' }}
              onMouseDown={() => isCompleted && setIsDragging(true)}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
              onMouseMove={handleMouseMove}
            >
              {/* Enhanced Version (Background) */}
              <img
                src={isCompleted && activeJob.processedFileUrl ? activeJob.processedFileUrl : mediaSrc}
                alt="Enhanced"
                className="absolute inset-0 w-full h-full object-contain"
              />

              {/* Original Clipped Layer when completed */}
              {isCompleted && (
                <div
                  className="absolute inset-0 overflow-hidden cursor-col-resize"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src={mediaSrc}
                    alt="Original"
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                </div>
              )}

              {/* Comparison Slider Handle */}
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

              {/* Labels */}
              <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[11px] text-white/80 font-medium">
                Original
              </div>
              {isCompleted && (
                <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-md bg-purple-950/80 border border-purple-500/30 backdrop-blur-md text-[11px] text-purple-200 font-medium">
                  Enhanced {scale} ({selectedPreset})
                </div>
              )}
            </div>
          ) : (
            /* Video Synchronized Dual Preview */
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-text-muted font-medium">Original Video</span>
                  <div className="rounded-xl overflow-hidden border border-border-subtle bg-black aspect-video relative">
                    <video
                      ref={origVideoRef}
                      src={mediaSrc}
                      className="w-full h-full object-contain"
                      playsInline
                      loop
                      muted
                      controls={!isCompleted}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs text-purple-300 font-medium">
                    {isCompleted ? `Topaz Enhanced (${resolution})` : 'Enhanced Stream'}
                  </span>
                  <div className="rounded-xl overflow-hidden border border-purple-500/30 bg-black aspect-video relative flex items-center justify-center">
                    {isCompleted && activeJob?.processedFileUrl ? (
                      <video
                        ref={procVideoRef}
                        src={activeJob.processedFileUrl}
                        className="w-full h-full object-contain"
                        playsInline
                        loop
                      />
                    ) : (
                      <div className="text-center p-4">
                        <p className="text-xs text-text-muted">
                          Configure presets and click &quot;Enhance Video Now&quot; below
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {isCompleted && (
                <div className="flex justify-center pt-2">
                  <button
                    onClick={toggleVideoPlay}
                    className="btn-secondary py-1.5 px-5 rounded-full flex items-center gap-2 text-xs font-semibold"
                  >
                    {isVideoPlaying ? 'Pause Sync Playback' : 'Play Both Videos Together'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Enhancement Disclaimer Note */}
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-border-subtle text-[11px] text-text-muted leading-relaxed">
            <span className="font-semibold text-purple-300">ℹ AI Upscaling Notice:</span> Up to 10× enhancement. Results depend on input quality and do not guarantee recovery of missing original detail.
          </div>
        </div>

        {/* Right Column: Controls Sidebar */}
        <div className="space-y-4 lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-1">
          {/* Presets Card */}
          <div className="glass rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
              {isVideo ? 'Topaz Model Preset' : 'AI Preset'}
            </h3>
            <PresetSelector
              presets={isVideo ? videoPresets : photoPresets}
              selected={selectedPreset}
              onSelect={setSelectedPreset}
            />
          </div>

          {/* Video Resolution or Photo Scale Selector */}
          {isVideo ? (
            <div className="glass rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">Target Resolution</h3>
              <div className="grid grid-cols-2 gap-2">
                {videoResolutions.map((r) => (
                  <button
                    key={r.id}
                    disabled={!r.available}
                    onClick={() => setResolution(r.id as any)}
                    className={`
                      p-2.5 rounded-xl text-xs font-semibold transition-all text-left flex flex-col justify-between
                      ${!r.available ? 'opacity-40 cursor-not-allowed bg-white/[0.02]' : ''}
                      ${resolution === r.id && r.available
                        ? 'bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/50 text-white shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                        : r.available ? 'bg-white/[0.03] text-text-secondary hover:bg-white/[0.06]' : ''
                      }
                    `}
                  >
                    <span>{r.label}</span>
                    <span className="text-[10px] text-text-muted mt-1 font-normal">
                      {r.available ? `${r.credits} Credits` : 'Pro Plan Soon'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="glass rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">Upscale Factor</h3>
              <div className="flex gap-2">
                {scaleOptions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setScale(s)}
                    className={`
                      flex-1 py-2 rounded-lg text-xs font-semibold transition-all
                      ${scale === s
                        ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                        : 'bg-white/[0.03] text-text-muted hover:bg-white/[0.06] hover:text-text-secondary'
                      }
                    `}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Photo Specific Fine-Tuning Controls */}
          {!isVideo && (
            <div className="glass rounded-xl p-4 space-y-4">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">Parameters</h3>

              <SliderControl
                label="Denoise"
                value={denoise}
                onChange={setDenoise}
              />

              <SliderControl
                label="Sharpness"
                value={sharpness}
                onChange={setSharpness}
              />

              <div className="space-y-3">
                <ToggleSwitch
                  label="Face Recovery"
                  enabled={faceRecoveryEnabled}
                  onChange={setFaceRecoveryEnabled}
                />
                {faceRecoveryEnabled && (
                  <SliderControl
                    label="Recovery Strength"
                    value={faceRecovery}
                    onChange={setFaceRecovery}
                  />
                )}
              </div>

              <SliderControl
                label="Output Quality"
                value={outputQuality}
                min={50}
                onChange={setOutputQuality}
                unit="%"
              />
            </div>
          )}

          {/* Video Audio Preservation Toggle */}
          {isVideo && (
            <div className="glass rounded-xl p-4 space-y-3">
              <ToggleSwitch
                label="Preserve Original Audio"
                enabled={preserveAudio}
                onChange={setPreserveAudio}
              />
            </div>
          )}

          {/* Action & Credit Confirmation Bar */}
          <div className="glass rounded-xl p-4 space-y-3 sticky bottom-0 border border-purple-500/30 glow-purple">
            <div className="flex justify-between items-center text-xs">
              <span className="text-text-muted">Estimated Cost</span>
              <span className="font-bold text-amber-300">{calculatedCredits} Credits</span>
            </div>

            {!isCompleted ? (
              <button
                onClick={handleProcess}
                disabled={isProcessing}
                className="btn-primary w-full py-3 text-sm font-semibold flex items-center justify-center gap-2"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                {isProcessing ? 'Processing in Cluster...' : `Confirm & Enhance (${calculatedCredits} Cr)`}
              </button>
            ) : (
              <div className="space-y-2">
                <a
                  href={`/api/v1/jobs/${activeJob?.id}/download?target=processed`}
                  download
                  className="btn-primary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download Enhanced Media
                </a>

                <button
                  onClick={handleProcess}
                  className="btn-secondary w-full py-2 text-xs font-medium"
                >
                  Re-process with New Settings
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
