import type { Reference } from '@/content/schema';

import { RichText } from './rich-text';

type Block = Reference['tabs'][number]['blocks'][number];

/** Complexities such as O(n log n), and plain numbers, read best in mono. */
const isMono = (cell: string) => /^O\(.*\)$/.test(cell) || /^[\d.,]+$/.test(cell);

/** Text with its key terms in **bold**. */
function BlockView({ block, level }: { block: Block; level: 'h3' | 'h4' }) {
  switch (block.kind) {
    case 'heading': {
      const Heading = level;
      return <Heading className="pt-2 text-body font-bold text-ink">{block.text}</Heading>;
    }
    case 'text':
      return (
        <p>
          <RichText text={block.text} />
        </p>
      );
    case 'bullets':
      return (
        <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-muted">
          {block.items.map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case 'table':
      return (
        <div className="overflow-x-auto rounded-lg border-hairline border-line">
          <table className="w-full border-collapse text-left text-body-sm">
            <thead className="bg-surface">
              <tr>
                {block.columns.map((column) => (
                  <th key={column} scope="col" className="px-3 py-2 font-medium text-muted">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join('|')} className="border-t-hairline border-line">
                  {row.map((cell, index) => (
                    <td
                      key={index}
                      className={`px-3 py-2 align-top ${index === 0 ? 'w-1/2 text-ink' : ''} ${
                        isMono(cell) ? 'font-mono text-code whitespace-nowrap tabular-nums' : ''
                      }`}
                    >
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/**
 * One tab's blocks (text, bullets, tables, sub-headings at `level`), in the sheet's reading
 * style. The topic page lays each tab out as a section of its own.
 */
export function ReferenceBlocks({
  blocks,
  level = 'h4',
}: {
  blocks: readonly Block[];
  level?: 'h3' | 'h4';
}) {
  return (
    <div className="flex flex-col gap-3 text-body text-ink-2">
      {blocks.map((block, index) => (
        <BlockView key={index} block={block} level={level} />
      ))}
    </div>
  );
}

export type ReferenceSheetProps = {
  reference: Reference;
  /** The level of each tab's heading, so the sheet fits the page or dialog around it. */
  level?: 'h2' | 'h3';
};

/**
 * A topic's reference sheet (F-801–F-803), every tab in order as plain HTML: readable with
 * JavaScript off, findable with the browser's search, and printable.
 */
export function ReferenceSheet({ reference, level = 'h3' }: ReferenceSheetProps) {
  const Heading = level;
  return (
    <div className="flex flex-col gap-10">
      {reference.tabs.map((tab) => (
        <section
          key={tab.id}
          aria-labelledby={`reference-${tab.id}`}
          className="flex flex-col gap-3"
        >
          <Heading id={`reference-${tab.id}`} className="text-headline text-ink">
            {tab.title}
          </Heading>
          <ReferenceBlocks blocks={tab.blocks} level={level === 'h2' ? 'h3' : 'h4'} />
        </section>
      ))}
    </div>
  );
}
