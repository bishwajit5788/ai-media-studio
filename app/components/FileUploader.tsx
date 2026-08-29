'use client';

import { useState, useCallback, useRef } from 'react';

interface FileUploaderProps {
  accept: string;
  label: string;
  sublabel?: string;
  onFileSelect: (file: File) => void;
}

export default function FileUploader({ accept, label, sublabel, onFileSelect }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    setFileName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else if (file.type.startsWith('video/')) {
      setPreview('video');
    }
    onFileSelect(file);
  }, [onFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleClick = () => inputRef.current?.click();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative cursor-pointer rounded-2xl border-2 border-dashed p-10 sm:p-16
        flex flex-col items-center justify-center text-center
        transition-all duration-300 min-h-[280px]
        ${isDragging
          ? 'border-purple-400 bg-purple-500/10 scale-[1.02]'
          : 'border-border-subtle hover:border-border-glow hover:bg-white/[0.02]'
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />

      {preview && preview !== 'video' ? (
        <div className="space-y-4">
          <div className="relative w-32 h-32 mx-auto rounded-xl overflow-hidden border border-border-subtle">
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          </div>
          <p className="text-sm text-text-secondary truncate max-w-xs">{fileName}</p>
          <p className="text-xs text-purple-400">Click or drop to replace</p>
        </div>
      ) : preview === 'video' ? (
        <div className="space-y-4">
          <div className="flex h-20 w-20 mx-auto items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/20">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-purple-400">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
          <p className="text-sm text-text-secondary truncate max-w-xs">{fileName}</p>
          <p className="text-xs text-purple-400">Click or drop to replace</p>
        </div>
      ) : (
        <>
          {/* Upload Icon */}
          <div className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300 ${isDragging ? 'bg-purple-500/20 scale-110' : 'bg-white/5'}`}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-colors ${isDragging ? 'text-purple-400' : 'text-text-muted'}`}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>

          <p className="text-lg font-semibold text-foreground mb-1">{label}</p>
          {sublabel && <p className="text-sm text-text-muted mb-4">{sublabel}</p>}
          <p className="text-xs text-text-muted">
            or <span className="text-purple-400 hover:text-purple-300 underline underline-offset-2">browse files</span>
          </p>
        </>
      )}

      {/* Animated border glow on drag */}
      {isDragging && (
        <div className="absolute inset-0 rounded-2xl pointer-events-none animate-pulse-glow" />
      )}
    </div>
  );
}
