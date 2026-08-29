import Link from 'next/link';

export default function BgRemoverPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
      {/* Header */}
      <div className="text-center mb-12 sm:mb-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors mb-6"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to Home
        </Link>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4">
          <span className="gradient-text">Background Remover</span>
        </h1>
        <p className="text-text-secondary text-lg max-w-lg mx-auto">
          Choose your media type to get started with AI-powered background removal.
        </p>
      </div>

      {/* Selection Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {/* Photo BG Remover */}
        <Link href="/bg-remover/photo" className="group block">
          <div className="gradient-border rounded-2xl bg-card hover:bg-card-hover p-8 sm:p-10 transition-all duration-300 hover:scale-[1.02] h-full">
            <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 transition-transform duration-300 group-hover:scale-110">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">Photo BG Remover</h2>
            <p className="text-text-secondary text-sm leading-relaxed mb-4">
              Remove backgrounds from photos with AI precision. Supports JPG, PNG, and WebP formats.
            </p>
            <div className="flex items-center gap-2 text-purple-400 font-medium text-sm group-hover:text-purple-300 transition-colors">
              <span>Select</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
                <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
              </svg>
            </div>
          </div>
        </Link>

        {/* Video BG Remover */}
        <Link href="/bg-remover/video" className="group block">
          <div className="gradient-border rounded-2xl bg-card hover:bg-card-hover p-8 sm:p-10 transition-all duration-300 hover:scale-[1.02] h-full">
            <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 transition-transform duration-300 group-hover:scale-110">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">Video BG Remover</h2>
            <p className="text-text-secondary text-sm leading-relaxed mb-4">
              Remove backgrounds from video clips frame by frame. Supports MP4 and WebM formats.
            </p>
            <div className="flex items-center gap-2 text-blue-400 font-medium text-sm group-hover:text-blue-300 transition-colors">
              <span>Select</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
                <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
              </svg>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
