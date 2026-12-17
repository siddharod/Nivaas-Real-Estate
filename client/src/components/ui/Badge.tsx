import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'terracotta' | 'forest' | 'danger';

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-subtle text-ink border-sand',
  terracotta: 'bg-terracotta-soft text-terracotta border-terracotta/20',
  forest: 'bg-forest-soft text-forest border-forest/20',
  danger: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
