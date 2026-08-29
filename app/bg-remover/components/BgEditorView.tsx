'use client';

import { useState, useCallback } from 'react';
import ToggleSwitch from '../../components/ToggleSwitch';

interface BgEditorViewProps {
  originalSrc: string;
  /** The processed result image URL (transparent PNG from the API). */
  resultSrc?: string;
  mediaType: 'photo' | 'video';
}

export default function BgEditorView({ originalSrc, resultSrc, mediaType }: BgEditorViewProps) {
  const [enhanceQuality, setEnhanceQuality] = useState(false);
  const [bgMode, setBgMode] = useState<'transparent' | 'color' | 'image'>('transparent');
  const [bgColor, setBgColor] = useState('#1a1a2e');
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  // Use result image if available, otherwise fall back to original (mock mode)
  const resultImage = resultSrc || originalSrc;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  };

  const handleDownload = useCallback(() => {
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = 'pixelforge-result.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [resultImage]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
      {/* Preview Area */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-sm font-medium text-text-muted uppercase tracking-wider">Preview</span>
          <div className="flex-1 h-px bg-border-subtle" />
          <span className="text-xs text-purple-400">Drag slider to compare</span>
        </div>

        {/* Comparison Slider */}
        <div
          className="relative rounded-xl overflow-hidden border border-border-subtle cursor-col-resize select-none"
          style={{ aspectRatio: '16/10' }}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          onMouseLeave={() => setIsDragging(false)}
          onMouseMove={handleMouseMove}
          onTouchStart={() => setIsDragging(true)}
          onTouchEnd={() => setIsDragging(false)}
          onTouchMove={handleTouchMove}
        >
          {/* Result (background layer — full width) */}
          <div className="absolute inset-0">
            {bgMode === 'transparent' ? (
              <div className="absolute inset-0 checkerboard" />
            ) : bgMode === 'color' ? (
              <div className="absolute inset-0" style={{ backgroundColor: bgColor }} />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 to-blue-900/50" />
            )}
            {mediaType === 'photo' ? (
              <img
                src={resultImage}
                alt="Result"
                className="absolute inset-0 w-full h-full object-contain mix-blend-normal"
                style={{ filter: enhanceQuality ? 'contrast(1.05) saturate(1.1)' : 'none' }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="h-16 w-16 mx-auto mb-3 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-purple-400">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                  <p className="text-sm text-text-muted">Video preview (coming in Phase 4)</p>
                </div>
              </div>
            )}
          </div>

          {/* Original (clipped layer — left side) */}
          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}>
            <div className="absolute inset-0 bg-[#0c0c1d]" />
            {mediaType === 'photo' ? (
              <img src={originalSrc} alt="Original" className="absolute inset-0 w-full h-full object-contain" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0c0c1d]">
                <p className="text-sm text-text-muted">Original Video</p>
              </div>
            )}
          </div>

          {/* Slider Handle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/80 z-10"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-white/10 backdrop-blur-md border border-white/30 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M8 6l-4 6 4 6" /><path d="M16 6l4 6-4 6" />
              </svg>
            </div>
          </div>

          {/* Labels */}
          <div className="absolute top-3 left-3 z-20 px-2 py-1 rounded-md bg-black/50 backdrop-blur-sm text-xs text-white/70">
            Original
          </div>
          <div className="absolute top-3 right-3 z-20 px-2 py-1 rounded-md bg-black/50 backdrop-blur-sm text-xs text-white/70">
            Result
          </div>
        </div>
      </div>

      {/* Controls Sidebar */}
      <div className="space-y-5">
        <div className="glass rounded-xl p-5 space-y-5">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Options</h3>

          <ToggleSwitch
            label="Enhance quality"
            enabled={enhanceQuality}
            onChange={setEnhanceQuality}
          />

          {/* Background Mode */}
          <div className="space-y-2">
            <span className="text-sm text-text-secondary">Background</span>
            <div className="flex gap-2">
              {(['transparent', 'color', 'image'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setBgMode(mode)}
                  className={`
                    flex-1 py-2 px-3 rounded-lg text-xs font-medium capitalize transition-all
                    ${bgMode === mode
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      : 'bg-white/[0.03] text-text-muted border border-transparent hover:bg-white/[0.06]'
                    }
                  `}
                >
                  {mode}
                </button>
              ))}
            </div>

            {bgMode === 'color' && (
              <div className="flex items-center gap-3 mt-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-8 w-8 rounded-lg border border-border-subtle cursor-pointer bg-transparent"
                />
                <span className="text-xs text-text-muted font-mono">{bgColor}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button className="btn-secondary w-full flex items-center justify-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M12 8v8" /><path d="M8 12h8" />
            </svg>
            Replace Background
          </button>
          <button
            onClick={handleDownload}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download Result
          </button>
        </div>
      </div>
    </div>
  );
}
