import FeatureCard from "./components/FeatureCard";

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Decorative orbs */}
        <div className="absolute top-20 left-1/4 h-96 w-96 rounded-full bg-purple-500/[0.07] blur-[120px] pointer-events-none" />
        <div className="absolute top-40 right-1/4 h-80 w-80 rounded-full bg-blue-500/[0.05] blur-[100px] pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-16 sm:pb-24">
          {/* Badge */}
          <div className="flex justify-center mb-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/5 px-4 py-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
              <span className="text-xs font-medium text-purple-300">AI-Powered Media Tools</span>
            </div>
          </div>

          {/* Headline */}
          <h1 className="text-center text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6 animate-fade-in-up">
            <span className="block">Transform Your Media</span>
            <span className="block gradient-text mt-1">With AI Precision</span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto max-w-2xl text-center text-lg sm:text-xl text-text-secondary leading-relaxed mb-14 animate-fade-in-up stagger-2 opacity-0">
            Professional-grade background removal and image enhancement.
            Studio-quality results powered by cutting-edge AI technology.
          </p>

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto animate-fade-in-up stagger-3 opacity-0">
            <FeatureCard
              title="BG Remover"
              description="Remove backgrounds from photos and videos instantly. Get transparent or custom backgrounds with pixel-perfect accuracy."
              href="/bg-remover"
              gradient="purple"
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="m3 3 18 18" />
                  <path d="M21 15H15V21" />
                </svg>
              }
            />
            <FeatureCard
              title="Enhancer"
              description="Upscale and enhance images and videos with AI. Sharpen details, reduce noise, and recover faces for stunning results."
              href="/enhancer"
              gradient="blue"
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 3 6 6 6-6" />
                  <path d="m6 21 6-6 6 6" />
                  <path d="M3 12h18" />
                </svg>
              }
            />
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-6 sm:gap-10 mt-16 animate-fade-in-up stagger-4 opacity-0">
            {[
              { value: '10M+', label: 'Images Processed' },
              { value: '4.9★', label: 'User Rating' },
              { value: '<3s', label: 'Processing Time' },
              { value: '99.9%', label: 'Accuracy' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-xl sm:text-2xl font-bold gradient-text">{stat.value}</div>
                <div className="text-xs text-text-muted mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
