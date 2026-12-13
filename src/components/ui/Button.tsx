'use client';

import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', loading = false, disabled, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      primary: 'bg-accent text-text-inverse hover:bg-accent-hover focus-visible:ring-accent shadow-sm hover:shadow-md active:scale-[0.98]',
      secondary: 'bg-bg-tertiary text-text-primary hover:bg-bg-active focus-visible:ring-border-secondary',
      ghost: 'text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-border-secondary',
      outline: 'border border-border-primary bg-transparent hover:bg-bg-hover focus-visible:ring-border-secondary',
      danger: 'bg-error text-text-inverse hover:bg-red-600 focus-visible:ring-error',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm gap-1.5 h-9',
      md: 'px-4 py-2 text-base gap-2 h-10',
      lg: 'px-6 py-3 text-lg gap-2 h-12',
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';