'use client';

import Link from 'next/link';
import { setPendingScroll } from '@/app/lib/pendingScroll';

/** Goes to the home page and scrolls to `section`, keeping the URL free of #. */
export default function BackToSection({ section, className, children }: { section: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href="/" scroll={false} className={className} onClick={() => setPendingScroll(section)}>
      {children}
    </Link>
  );
}
