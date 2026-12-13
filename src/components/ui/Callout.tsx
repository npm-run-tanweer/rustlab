'use client';

import { Callout as CalloutType } from '@/types/documentation';
import { Icon } from './Icon';

const calloutStyles: Record<CalloutType['type'] | 'success', string> = {
  note: 'border-info bg-info-light text-info-dark',
  tip: 'border-success bg-success-light text-success-dark',
  warning: 'border-warning bg-warning-light text-warning-dark',
  danger: 'border-error bg-error-light text-error-dark',
  info: 'border-accent bg-accent-light text-accent-dark',
  success: 'border-success bg-success-light text-success-dark',
};

const calloutIcons: Record<CalloutType['type'] | 'success', string> = {
  note: 'info',
  tip: 'lightbulb',
  warning: 'alert-circle',
  danger: 'alert-circle',
  info: 'info',
  success: 'check',
};

const calloutTitles: Record<CalloutType['type'] | 'success', string> = {
  note: 'Note',
  tip: 'Tip',
  warning: 'Warning',
  danger: 'Danger',
  info: 'Info',
  success: 'Success',
};

interface CalloutProps {
  type?: CalloutType['type'] | 'success';
  title?: string;
  children?: React.ReactNode;
  content?: string;
}

export function CalloutComponent({ type = 'info', title, children, content }: CalloutProps) {
  const style = calloutStyles[type];
  const iconName = calloutIcons[type];
  const defaultTitle = calloutTitles[type];

  const calloutContent = content || children;

  return (
    <div
      className={`flex gap-3 p-4 rounded-lg border-l-4 ${style}`}
      role="note"
      aria-label={`${type}: ${title || defaultTitle}`}
    >
      <Icon name={iconName} size={20} className="flex-shrink-0" />
      <div className="flex-1">
        {(title || defaultTitle) && (
          <p className="font-medium text-sm">{title || defaultTitle}</p>
        )}
        <div className="prose prose-sm mt-1 text-text-secondary">
          {calloutContent}
        </div>
      </div>
    </div>
  );
}