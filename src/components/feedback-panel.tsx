import { Button } from './button';
import { Icon } from './icon';

const RESULTS = {
  correct: {
    surface: 'bg-success-soft',
    icon: 'done',
    iconTone: 'success',
    title: 'text-success-ink',
  },
  incorrect: {
    surface: 'bg-danger-soft',
    icon: 'incorrect',
    iconTone: 'danger',
    title: 'text-danger',
  },
} as const;

export type FeedbackResult = keyof typeof RESULTS;

export type FeedbackPanelProps = {
  result: FeedbackResult;
  /** "Correct" or "Not quite" */
  title: string;
  /** Why, in one or two sentences. */
  explanation: string;
  actionLabel: string;
  onAction?: () => void;
  /** An optional second action beside the main one, e.g. "See in lesson". */
  secondaryLabel?: string;
  onSecondary?: () => void;
};

/** The verdict after answering a question, announced to screen readers, with what to do next. */
export function FeedbackPanel({
  result,
  title,
  explanation,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
}: FeedbackPanelProps) {
  const spec = RESULTS[result];
  return (
    <div role="status" className={`flex flex-col gap-4 rounded-xl p-5 ${spec.surface}`}>
      <div className="flex flex-col gap-1.5">
        <p className={`flex items-center gap-2 text-headline font-bold ${spec.title}`}>
          <Icon name={spec.icon} tone={spec.iconTone} />
          {title}
        </p>
        <p className="text-body text-ink-2">{explanation}</p>
      </div>
      <div className="flex gap-3">
        {secondaryLabel ? (
          <Button
            label={secondaryLabel}
            variant="neutral"
            size="compact"
            className="flex-1"
            {...(onSecondary ? { onClick: onSecondary } : {})}
          />
        ) : null}
        <Button
          label={actionLabel}
          size="compact"
          className="flex-1"
          {...(onAction ? { onClick: onAction } : {})}
        />
      </div>
    </div>
  );
}
