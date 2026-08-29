'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import FileUploader from '../components/FileUploader';
import EnhancerEditor from './components/EnhancerEditor';

type Stage = 'upload' | 'editor';

export default function EnhancerPage() {
  const [stage, setStage] = useState<Stage>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mediaSrc, setMediaSrc] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    if (file.type.startsWith('video/')) {
      setMediaType('video');
      const url = URL.createObjectURL(file);
      setMediaSrc(url);
    } else {
      setMediaType('image');
      const reader = new FileReader();
      reader.onload = (e) => setMediaSrc(e.target?.result as string);
      reader.readAsDataURL(file);
    }
    setStage('editor');
  }, []);

  const handleReset = () => {
    setStage('upload');
    setMediaSrc(null);
    setSelectedFile(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to Home
          </Link>
          <div className="h-4 w-px bg-border-subtle" />
          <h1 className="text-xl sm:text-2xl font-bold">
            <span className="gradient-text">AI Studio</span> Enhancer
          </h1>
        </div>

        {stage === 'editor' && (
          <button onClick={handleReset} className="btn-ghost text-xs">
            ↻ New Media Upload
          </button>
        )}
      </div>

      {/* Upload Stage */}
      {stage === 'upload' && (
        <div className="max-w-2xl mx-auto animate-fade-in">
          <FileUploader
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
            label="Drop your photo or video here"
            sublabel="Supports JPG, PNG, WebP, MP4, MOV, WebM • Up to 100MB"
            onFileSelect={handleFileSelect}
          />
          <p className="text-center text-xs text-text-muted mt-4">
            Powered by PixelForge SuperRes Transformer & Topaz Video AI Engine
          </p>
        </div>
      )}

      {/* Editor & Processing Stage */}
      {stage === 'editor' && mediaSrc && selectedFile && (
        <div className="animate-fade-in">
          <EnhancerEditor
            file={selectedFile}
            mediaSrc={mediaSrc}
            mediaType={mediaType}
          />
        </div>
      )}
    </div>
  );
}
