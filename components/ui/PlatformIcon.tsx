/**
 * ui/PlatformIcon.tsx
 * Platform icon chip — PS5, Xbox, PC, Nintendo, Mobile
 */
import React from 'react';
import { Monitor, Gamepad2, Smartphone } from 'lucide-react';

const PLATFORM_COLORS: Record<string, string> = {
  PS5: 'text-blue-300 border-blue-500/60',
  PS4: 'text-blue-300 border-blue-400/60',
  Xbox: 'text-green-300 border-green-500/60',
  'Xbox Series X': 'text-green-300 border-green-500/60',
  'Xbox One': 'text-green-300 border-green-400/60',
  PC: 'text-slate-200 border-slate-400/60',
  Nintendo: 'text-red-300 border-red-500/60',
  'Nintendo Switch': 'text-red-300 border-red-500/60',
  Mobile: 'text-purple-300 border-purple-500/60',
};

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  PC: <Monitor className="w-3 h-3" />,
  Mobile: <Smartphone className="w-3 h-3" />,
};

interface PlatformIconProps {
  platform: string;
  showLabel?: boolean;
  size?: 'xs' | 'sm';
  className?: string;
}

export function PlatformIcon({ platform, showLabel = true, size = 'xs', className = '' }: PlatformIconProps) {
  const colors = PLATFORM_COLORS[platform] ?? 'text-slate-300 border-slate-500/60';
  const icon = PLATFORM_ICONS[platform] ?? <Gamepad2 className="w-3 h-3" />;
  const label = platform.replace('Nintendo ', '').replace('Xbox Series X', 'XSX').replace('Xbox One', 'XBO');
  const sizeClass = size === 'sm' ? 'px-2.5 py-1 text-xs gap-1.5' : 'px-2 py-0.5 text-[10px] gap-1';

  return (
    <span
      className={`inline-flex items-center ${sizeClass} rounded border font-semibold bg-brand-bg ${colors} ${className}`}
    >
      {icon}
      {showLabel && <span>{label}</span>}
    </span>
  );
}

interface PlatformListProps {
  platforms: string[];
  max?: number;
  className?: string;
}

export function PlatformList({ platforms, max = 3, className = '' }: PlatformListProps) {
  const visible = platforms.slice(0, max);
  const extra = platforms.length - max;
  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {visible.map((p) => (
        <PlatformIcon key={p} platform={p} />
      ))}
      {extra > 0 && (
        <span className="text-[10px] text-slate-300 bg-brand-bg px-1.5 py-0.5 border border-slate-500/60 rounded font-semibold">
          +{extra}
        </span>
      )}
    </div>
  );
}
