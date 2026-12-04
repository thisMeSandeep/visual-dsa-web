/** Hand-drawn marks from Home's hero, shared with the site's share card. */

/** Three short strokes above the headline, like a hand-drawn "look". */
export function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        <line x1="4" y1="21" x2="11" y2="25" />
        <line x1="10" y1="10" x2="15" y2="17" />
        <line x1="22" y1="4" x2="21" y2="13" />
      </g>
    </svg>
  );
}

/** A loose hand-drawn underline under the highlighted words. */
export function Squiggle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden className={className}>
      <path
        d="M3 9 C 45 3, 85 13, 125 7 S 185 4, 197 8"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
