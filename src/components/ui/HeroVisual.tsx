'use client';

import { Icon } from './Icon';

export function HeroVisual() {
  return (
    <div className="relative bg-bg-secondary border border-border-primary rounded-2xl overflow-hidden max-w-full">
      <div className="flex items-center gap-2 px-4 py-3 bg-bg-tertiary border-b border-border-primary">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-error" />
          <div className="w-3 h-3 rounded-full bg-warning" />
          <div className="w-3 h-3 rounded-full bg-success" />
        </div>
        <span className="text-xs text-text-tertiary ml-3 font-mono truncate">memory.rs</span>
      </div>
      <div className="p-4 lg:p-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-bg-primary border border-border-primary rounded-xl p-4 min-w-0">
            <div className="flex items-center gap-2 text-accent mb-3">
              <Icon name="hash" size={16} />
              <span className="font-medium text-text-primary text-sm">Stack</span>
            </div>
            <div className="space-y-2 font-mono text-xs text-text-secondary">
              <div className="flex justify-between">
                <span>msg</span>
                <span className="text-accent">String</span>
              </div>
              <div className="border-t border-border-primary pt-2 space-y-1 pl-2">
                <div className="flex justify-between text-text-tertiary">
                  <span>ptr</span>
                  <span>0x7fff...</span>
                </div>
                <div className="flex justify-between text-text-tertiary">
                  <span>len</span>
                  <span>13</span>
                </div>
                <div className="flex justify-between text-text-tertiary">
                  <span>cap</span>
                  <span>13</span>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-bg-primary border border-border-primary rounded-xl p-4 min-w-0">
            <div className="flex items-center gap-2 text-accent mb-3">
              <Icon name="folder" size={16} />
              <span className="font-medium text-text-primary text-sm">Heap</span>
            </div>
            <div className="space-y-2 font-mono text-xs text-text-secondary">
              <div className="bg-accent-light/30 border border-accent/30 rounded-lg p-2">
                <div className="flex items-center gap-1 text-accent">
                  <span>0x7fff...</span>
                  <span className="text-text-tertiary">&quot;Hello, Rust!&quot;</span>
                </div>
                <div className="flex gap-1 mt-1 flex-wrap">
                  {['H', 'e', 'l', 'l', 'o', ',', ' ', 'R', 'u', 's', 't', '!'].map((char, i) => (
                    <span
                      key={i}
                      className="w-6 h-6 bg-bg-tertiary border border-border-primary rounded text-center text-[10px] leading-[20px] font-mono text-text-secondary shrink-0"
                    >
                      {char === ' ' ? '␣' : char}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-bg-primary border border-border-primary rounded-xl p-4 min-w-0">
          <div className="flex items-center gap-2 text-accent mb-3">
            <Icon name="zap" size={16} />
            <span className="font-medium text-text-primary text-sm">Ownership Flow</span>
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap font-mono text-xs">
            <span className="px-2 py-1 bg-accent-light text-accent rounded shrink-0">1. String::from</span>
            <Icon name="chevronRight" size={14} className="text-text-tertiary shrink-0" />
            <span className="px-2 py-1 bg-accent-light text-accent rounded shrink-0">2. Heap alloc</span>
            <Icon name="chevronRight" size={14} className="text-text-tertiary shrink-0" />
            <span className="px-2 py-1 bg-accent-light text-accent rounded shrink-0">3. Stack ptr</span>
            <Icon name="chevronRight" size={14} className="text-text-tertiary shrink-0" />
            <span className="px-2 py-1 bg-accent-light text-accent rounded shrink-0">4. Drop on scope</span>
          </div>
        </div>
      </div>
    </div>
  );
}
