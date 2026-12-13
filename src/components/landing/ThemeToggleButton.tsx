'use client';

import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils';

export function ThemeToggleButton({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const handleToggle = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'inline-flex size-[40px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-border-primary bg-bg-primary text-text-primary shadow-[0_1px_2px_#0000000d] transition-transform duration-150 hover:bg-bg-hover active:scale-[0.97]',
        className,
      )}
    >
      <span
        className="inline-flex items-center justify-center transition-transform duration-300"
        style={{ transform: isDark ? 'rotate(180deg)' : 'rotate(0deg)' }}
      >
        <Icon name="contrast" size={18} />
      </span>
    </button>
  );
}
