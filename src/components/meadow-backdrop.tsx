import Image from 'next/image';
import type { ReactNode } from 'react';

import meadowFrame from '@/assets/images/meadow-frame.webp';

type OverMeadowProps = {
  id?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Content laid over the pastel meadow (Home's topic list, Settings). The picture shares a grid
 * cell with the content and is sticky: it rises with the page until it meets the top, then stays
 * put while the content scrolls over it. That works on iOS too, unlike
 * `background-attachment: fixed`. In dark, meadow-veil dims it.
 */
export function OverMeadow({ id, className = '', children }: OverMeadowProps) {
  return (
    <div id={id} className={`relative isolate grid ${className}`}>
      <div aria-hidden className="sticky top-0 -z-10 col-start-1 row-start-1 h-svh self-start">
        <div className="relative size-full">
          <Image src={meadowFrame} alt="" fill sizes="100vw" className="object-cover object-top" />
          <div className="meadow-veil absolute inset-0" />
        </div>
      </div>
      <div className="col-start-1 row-start-1 min-w-0">{children}</div>
    </div>
  );
}
