'use client';

import type { ReactNode } from 'react';
import { Icon } from './Icon';

type CalloutKind = 'note' | 'tip' | 'warning' | 'danger' | 'info' | 'success';

const calloutStyles: Record<CalloutKind, { box: string; icon: string }> = {
  note: {
    box: 'border-info/60 bg-info-light/50 text-text-primary',
    icon: 'text-info',
  },
  tip: {
    box: 'border-success/60 bg-success-light/45 text-text-primary',
    icon: 'text-success',
  },
  warning: {
    box: 'border-warning/70 bg-warning-light/50 text-text-primary',
    icon: 'text-warning',
  },
  danger: {
    box: 'border-error/60 bg-error-light/45 text-text-primary',
    icon: 'text-error',
  },
  info: {
    box: 'border-accent/60 bg-accent-light/55 text-text-primary',
    icon: 'text-accent',
  },
  success: {
    box: 'border-success/60 bg-success-light/45 text-text-primary',
    icon: 'text-success',
  },
};

const calloutIcons: Record<CalloutKind, string> = {
  note: 'info',
  tip: 'lightbulb',
  warning: 'alert-circle',
  danger: 'alert-circle',
  info: 'info',
  success: 'check',
};

const calloutTitles: Record<CalloutKind, string> = {
  note: 'Note',
  tip: 'Tip',
  warning: 'Warning',
  danger: 'Compiler Error / Pitfall',
  info: 'Concept Note',
  success: 'Key Guarantee',
};

interface CalloutProps {
  type?: CalloutKind;
  title?: string;
  children?: ReactNode;
  content?: string;
}

export function CalloutComponent({ type = 'info', title, children, content }: CalloutProps) {
  const style = calloutStyles[type] ?? calloutStyles.info;
  const iconName = calloutIcons[type] ?? 'info';
  const defaultTitle = calloutTitles[type] ?? 'Note';
  const calloutContent = content || children;

  return (
    <div
      className={`not-prose my-5 flex gap-3 rounded-xl border border-l-4 p-4 ${style.box}`}
      role="note"
      aria-label={`${type}: ${title || defaultTitle}`}
    >
      <Icon name={iconName} size={18} className={`mt-0.5 shrink-0 ${style.icon}`} />
      <div className="min-w-0 flex-1">
        {(title || defaultTitle) && (
          <p className="m-0 text-sm font-semibold text-text-primary">{title || defaultTitle}</p>
        )}
        <div className="mt-1 text-sm leading-relaxed text-text-secondary [&>p]:m-0 [&>p+p]:mt-2">
          {calloutContent}
        </div>
      </div>
    </div>
  );
}
