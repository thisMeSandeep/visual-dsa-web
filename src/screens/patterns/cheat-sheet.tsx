import Link from 'next/link';

import { RichText } from '@/components/rich-text';
import { cheatSheet } from '@/content/patterns/cheat-sheet';
import { getTopicMeta } from '@/content/registry';

/**
 * The patterns cheat sheet (PT-11): one table, clue → pattern → usual cost, in groups by what the
 * problem hands you. Each pattern links to its topic. Plain HTML, prerendered, so it reads with
 * JavaScript off and the browser's search finds it. On a phone the cost moves under the pattern,
 * so the clue keeps its room.
 */
export function CheatSheet() {
  return (
    <div className="overflow-x-auto rounded-xl border-hairline border-line bg-surface-raised">
      <table className="w-full border-collapse text-left text-body-sm">
        <caption className="sr-only">
          Clues in a problem, the pattern each points to, and its usual time cost
        </caption>
        <thead className="bg-surface">
          <tr>
            <th scope="col" className="px-3 py-2.5 font-medium text-muted sm:px-4">
              Clue in the question
            </th>
            <th scope="col" className="px-3 py-2.5 font-medium text-muted sm:px-4">
              Pattern
            </th>
            <th
              scope="col"
              className="hidden px-3 py-2.5 font-medium whitespace-nowrap text-muted sm:table-cell sm:px-4"
            >
              Usual cost
            </th>
          </tr>
        </thead>
        {cheatSheet.map((group) => (
          <tbody key={group.id} className="border-t-hairline border-line">
            <tr>
              <th
                scope="rowgroup"
                colSpan={3}
                className="px-3 pt-5 pb-1.5 font-serif text-caption font-normal text-ink sm:px-4"
              >
                {group.title}
              </th>
            </tr>
            {group.rows.map((row) => {
              const topic = getTopicMeta(row.topicId);
              return (
                <tr key={`${row.topicId}:${row.clue}`} className="border-t-hairline border-line">
                  <td className="px-3 py-2.5 align-baseline text-pretty text-ink-2 sm:px-4">
                    <RichText text={row.clue} />
                  </td>
                  <td className="px-3 py-2.5 align-baseline sm:px-4">
                    <Link
                      href={`/topic/${row.topicId}`}
                      className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                    >
                      {topic?.title}
                    </Link>
                    <span className="mt-0.5 block font-mono text-index text-muted sm:hidden">
                      {row.cost}
                    </span>
                  </td>
                  <td className="hidden px-3 py-2.5 align-baseline font-mono text-index whitespace-nowrap text-ink sm:table-cell sm:px-4">
                    {row.cost}
                  </td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}
