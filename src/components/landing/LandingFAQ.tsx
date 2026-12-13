'use client';

import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Ferris } from '@/components/ui/Ferris';
import { MorphingIcon } from '@/components/ui/Icon';

interface FaqItem {
  id: string;
  question: string;
  answer: ReactNode;
}

const faqItems: FaqItem[] = [
  {
    id: 'run-browser',
    question: 'Does my Rust code actually compile and run?',
    answer:
      'Yes. The Playground and interactive examples compile through the Rust Playground backend (and local rustc when offline), returning real rustc diagnostics and stdout.',
  },
  {
    id: 'predict-first',
    question: 'Why predict before running the code?',
    answer:
      'Rust’s borrow checker catches subtle ownership rules at compile time. Guessing the outcome first and then inspecting the stack/heap trace builds lasting intuition.',
  },
  {
    id: 'beyond-basics',
    question: 'What can I learn beyond basic syntax?',
    answer:
      'Explore move semantics, mutable vs. shared borrows, lifetimes, error handling with ?, smart pointers, async concurrency, and 12 real-world projects.',
  },
];

const QUESTION_SELECTOR = '[data-slot="faq-question"]';

export function LandingFAQ() {
  const uid = useId();
  const [openId, setOpenId] = useState<string | null>(faqItems[0].id);
  const [typingId, setTypingId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const toggle = (id: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (openId === id) {
      setOpenId(null);
      setTypingId(null);
      return;
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setTypingId(null);
      setOpenId(id);
      return;
    }

    setOpenId(null);
    setTypingId(id);
    timerRef.current = setTimeout(() => {
      setTypingId(null);
      setOpenId(id);
    }, 240);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!target.matches(QUESTION_SELECTOR)) return;

    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(QUESTION_SELECTOR),
    );
    const idx = buttons.indexOf(target);
    let nextIdx = -1;

    if (event.key === 'ArrowDown') nextIdx = (idx + 1) % buttons.length;
    else if (event.key === 'ArrowUp') nextIdx = (idx - 1 + buttons.length) % buttons.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = buttons.length - 1;

    if (nextIdx !== -1) {
      event.preventDefault();
      buttons[nextIdx]?.focus();
    }
  };

  return (
    <section className="border-t border-border-primary px-5 py-11 sm:px-11 sm:py-14" id="faq" aria-labelledby="faq-title">
      <div className="grid gap-6">
        <h2 id="faq-title" className="m-0 text-3xl font-medium tracking-tight text-text-primary">
          Before you start
        </h2>
        <div
          data-slot="faq"
          onKeyDown={onKeyDown}
          className="flex w-full flex-col gap-3 border-t border-border-primary pt-6"
        >
          {faqItems.map((item) => {
            const isOpen = openId === item.id;
            const isTyping = typingId === item.id;
            const qId = `${uid}-${item.id}-q`;
            const aId = `${uid}-${item.id}-a`;

            return (
              <Fragment key={item.id}>
                <button
                  id={qId}
                  type="button"
                  data-slot="faq-question"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? aId : undefined}
                  onClick={() => toggle(item.id)}
                  className={`group flex max-w-[88%] items-center gap-3 self-start rounded-[18px] rounded-bl-[6px] border px-4 py-2.5 text-left text-[15px] leading-[1.45] cursor-pointer transition-all duration-200 active:scale-[0.98] ${
                    isOpen || isTyping
                      ? 'border-accent/40 bg-accent-light text-text-primary shadow-xs'
                      : 'border-transparent bg-bg-tertiary text-text-primary hover:bg-bg-hover'
                  }`}
                >
                  <span className="flex-1">{item.question}</span>
                  <span
                    className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen || isTyping
                        ? 'bg-accent/15 text-accent'
                        : 'text-text-tertiary group-hover:text-text-primary'
                    }`}
                  >
                    <MorphingIcon active={isOpen || isTyping} from="plus" to="x" size={12} spring="bouncy" />
                  </span>
                </button>

                {isTyping && (
                  <div className="flex items-end justify-end gap-2.5" aria-live="polite">
                    <div className="inline-flex items-center gap-1 rounded-[18px] rounded-br-[6px] bg-accent/85 px-4 py-3 text-white">
                      <span className="typing-dot size-1.5 rounded-full bg-white" style={{ animationDelay: '0ms' }} />
                      <span className="typing-dot size-1.5 rounded-full bg-white" style={{ animationDelay: '150ms' }} />
                      <span className="typing-dot size-1.5 rounded-full bg-white" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="shrink-0 pb-0.5" aria-hidden="true">
                      <Ferris pose="gesture" size={32} />
                    </span>
                  </div>
                )}

                {isOpen && (
                  <div className="faq-pop flex items-end justify-end gap-2.5">
                    <section
                      id={aId}
                      aria-labelledby={qId}
                      className="max-w-[85%] rounded-[18px] rounded-br-[6px] bg-accent px-4 py-3 text-[15px] leading-[1.6] text-white shadow-sm"
                    >
                      {item.answer}
                    </section>
                    <span className="shrink-0 pb-0.5 transition-transform duration-300 hover:-rotate-6" aria-hidden="true">
                      <Ferris pose="gesture" size={34} />
                    </span>
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
