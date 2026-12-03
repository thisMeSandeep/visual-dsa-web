import { captionSegments } from '@/content/captions';

/** Text with `**bold**` terms, as captions and reference sheets write them. */
export function RichText({ text }: { text: string }) {
  return captionSegments(text).map((segment, index) =>
    segment.bold ? (
      <strong key={index} className="font-bold text-ink">
        {segment.text}
      </strong>
    ) : (
      segment.text
    ),
  );
}
