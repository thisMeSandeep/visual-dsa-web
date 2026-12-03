import type { ReactNode } from 'react';

export type PlaceholderScreenProps = {
  title: string;
  /** What the finished screen will be, and the plan step that builds it. */
  note: string;
  children?: ReactNode;
};

/** A route's stand-in until its plan step builds the real screen. */
export function PlaceholderScreen({ title, note, children }: PlaceholderScreenProps) {
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6 px-6 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-title font-bold">{title}</h1>
        <p className="text-body text-muted">{note}</p>
      </div>
      {children}
    </div>
  );
}
