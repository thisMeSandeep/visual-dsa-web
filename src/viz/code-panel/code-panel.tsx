'use client';

import { Tabs } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';

import { IconButton } from '@/components/icon-button';
import { config, type CodeLanguage } from '@/config';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useSlideIndicator } from '@/hooks/use-slide-indicator';

import { CODE_LANGUAGE_LABELS, CODE_LANGUAGE_SHORT_LABELS } from './labels';
import { centredOffset } from './scroll';
import type { CodePanelSample, CodeRole } from './types';
import { WatchRow, type Variables } from './watch-row';

/** Plain code takes the line's own colour. */
const ROLE_CLASS: Record<CodeRole, string> = {
  plain: '',
  keyword: 'text-code-keyword',
  name: 'text-code-name',
  string: 'text-code-string',
  number: 'text-code-number',
  comment: 'text-code-comment',
};

export type CodePanelProps = {
  sample: CodePanelSample;
  language: CodeLanguage;
  onLanguageChange: (language: CodeLanguage) => void;
  /** The current step's line id: its lines are highlighted and kept in the middle. */
  lineId?: string | undefined;
  /** The current step's variables, for the watch row (F-503). */
  vars?: Variables | undefined;
  /** The step before's, so the watch row can mark what changed. */
  previousVars?: Variables | undefined;
};

/** Keeps the first highlighted line in the middle of the scroller (F-501). */
function useCentredLine(line: number | undefined, sample: CodePanelSample) {
  const scroller = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const element = scroller.current;
    if (!element || line === undefined) return;
    const centre = (behavior: ScrollBehavior) => {
      const row = element.querySelectorAll<HTMLElement>('[data-line]')[line];
      if (!row || element.clientHeight === 0) return;
      const top = centredOffset({
        lineTop: row.offsetTop,
        lineHeight: row.offsetHeight,
        viewportHeight: element.clientHeight,
        contentHeight: element.scrollHeight,
      });
      element.scrollTo({ top, behavior });
    };
    centre(reducedMotion ? 'auto' : 'smooth');
    // While the panel opens or the window resizes, follow without animating.
    const observer = new ResizeObserver(() => centre('auto'));
    observer.observe(element);
    return () => observer.disconnect();
  }, [line, sample, reducedMotion]);
  return scroller;
}

/** Copy to the clipboard, with a tick for a moment after. */
function useCopy(text: string) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), config.code.copiedFeedbackMs);
    return () => clearTimeout(timer);
  }, [result]);
  // Called straight from the click, so Safari counts it as a user gesture.
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setResult('copied'),
      () => setResult('failed'),
    );
  return { copy, result };
}

/**
 * The code being run, with the step's lines highlighted (F-501), a tab per language (F-502), the
 * live variables (F-503) and Copy (F-505). Long lines scroll sideways rather than wrap, so line
 * numbers stay aligned. Fills its parent.
 */
export function CodePanel({
  sample,
  language,
  onLanguageChange,
  lineId,
  vars,
  previousVars,
}: CodePanelProps) {
  const highlighted = new Set(lineId ? (sample.lineIds[lineId] ?? []) : []);
  const scroller = useCentredLine(lineId ? sample.lineIds[lineId]?.[0] : undefined, sample);
  const { copy, result } = useCopy(sample.source);
  const tabsRef = useSlideIndicator<HTMLDivElement>('[aria-selected="true"]', language);

  return (
    <Tabs.Root
      value={language}
      onValueChange={(value) => onLanguageChange(value as CodeLanguage)}
      activationMode="automatic"
      className="flex size-full flex-col overflow-hidden rounded-xl bg-surface text-ink"
    >
      <div className="flex shrink-0 items-center gap-1 pr-1 pl-2">
        <Tabs.List
          ref={tabsRef}
          aria-label="Language"
          className="group/slide relative flex min-w-0 flex-1 gap-0.5 overflow-x-auto py-1"
        >
          <span
            aria-hidden
            className="slide-indicator invisible rounded-full bg-primary-soft group-data-ready/slide:visible group-data-still/slide:transition-none"
          />
          {config.app.codeLanguages.map((option) => (
            <Tabs.Trigger
              key={option}
              value={option}
              aria-label={CODE_LANGUAGE_LABELS[option]}
              className="tint relative min-h-touch shrink-0 rounded-full px-3 text-label font-medium text-muted transition-colors duration-press aria-selected:bg-primary-soft aria-selected:text-primary group-data-ready/slide:aria-selected:bg-transparent"
            >
              {CODE_LANGUAGE_SHORT_LABELS[option]}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <IconButton
          icon={result === 'copied' ? 'done' : 'copy'}
          label={result === 'copied' ? 'Copied' : 'Copy code'}
          onClick={copy}
        />
        <span role="status" className="sr-only">
          {result === 'copied'
            ? 'Code copied.'
            : result === 'failed'
              ? 'Couldn’t copy the code. Select it and copy instead.'
              : ''}
        </span>
      </div>
      <WatchRow vars={vars} previous={previousVars} />
      <Tabs.Content
        value={language}
        ref={scroller}
        tabIndex={0}
        className="relative min-h-0 flex-1 overflow-auto py-2"
      >
        <code className="block min-w-max px-2 font-mono text-code whitespace-pre">
          {sample.lines.map((tokens, index) => {
            const current = highlighted.has(index);
            return (
              <span
                key={index}
                data-line
                className={`flex gap-3 rounded-sm px-2 ${current ? 'bg-signal-soft' : ''}`}
              >
                <span
                  aria-hidden
                  className={`w-6 shrink-0 text-right select-none ${current ? 'text-signal-ink' : 'text-muted'}`}
                >
                  {index + 1}
                </span>
                <span>
                  {current ? <span className="sr-only">Current line: </span> : null}
                  {tokens.length === 0
                    ? ' '
                    : tokens.map(([text, role], i) =>
                        role === 'plain' ? (
                          text
                        ) : (
                          <span key={i} className={ROLE_CLASS[role]}>
                            {text}
                          </span>
                        ),
                      )}
                </span>
              </span>
            );
          })}
        </code>
      </Tabs.Content>
    </Tabs.Root>
  );
}
