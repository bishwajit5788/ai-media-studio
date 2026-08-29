import Link from 'next/link';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  gradient: 'purple' | 'blue';
}

export default function FeatureCard({ title, description, icon, href, gradient }: FeatureCardProps) {
  const gradientClasses = gradient === 'purple'
    ? 'from-purple-500/20 to-violet-600/10 hover:from-purple-500/30 hover:to-violet-600/20'
    : 'from-blue-500/20 to-cyan-500/10 hover:from-blue-500/30 hover:to-cyan-500/20';

  const iconBg = gradient === 'purple'
    ? 'from-purple-500 to-violet-600'
    : 'from-blue-500 to-cyan-500';

  const glowClass = gradient === 'purple' ? 'glow-purple' : 'glow-blue';

  return (
    <Link href={href} className="group block">
      <div className={`gradient-border relative rounded-2xl bg-gradient-to-br ${gradientClasses} p-8 sm:p-10 transition-all duration-500 hover:scale-[1.02] hover:${glowClass}`}>
        <div className="relative z-10">
          {/* Icon */}
          <div className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${iconBg} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
            {icon}
          </div>

          {/* Title */}
          <h3 className="text-2xl sm:text-3xl font-bold mb-3 text-foreground group-hover:gradient-text transition-all duration-300">
            {title}
          </h3>

          {/* Description */}
          <p className="text-text-secondary text-base sm:text-lg leading-relaxed mb-6 max-w-md">
            {description}
          </p>

          {/* CTA Arrow */}
          <div className="flex items-center gap-2 text-purple-400 font-medium group-hover:text-purple-300 transition-colors">
            <span>Get Started</span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </div>
        </div>

        {/* Decorative glow */}
        <div className={`absolute -top-20 -right-20 h-40 w-40 rounded-full bg-gradient-to-br ${iconBg} opacity-5 blur-3xl transition-opacity duration-500 group-hover:opacity-15`} />
      </div>
    </Link>
  );
}
