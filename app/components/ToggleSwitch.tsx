'use client';

interface ToggleSwitchProps {
  label: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export default function ToggleSwitch({ label, enabled, onChange }: ToggleSwitchProps) {
  return (
    <label className="flex items-center justify-between cursor-pointer group">
      <span className="text-sm text-text-secondary group-hover:text-foreground transition-colors">
        {label}
      </span>
      <button
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`
          relative inline-flex h-6 w-11 items-center rounded-full
          transition-all duration-300 focus:outline-none
          ${enabled
            ? 'bg-gradient-to-r from-purple-500 to-blue-500 shadow-[0_0_12px_rgba(139,92,246,0.4)]'
            : 'bg-white/10'
          }
        `}
      >
        <span
          className={`
            inline-block h-4 w-4 rounded-full bg-white shadow-md
            transition-all duration-300
            ${enabled ? 'translate-x-6' : 'translate-x-1'}
          `}
        />
      </button>
    </label>
  );
}
