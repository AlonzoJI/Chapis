'use client';

import Link from 'next/link';
import { useState } from 'react';
import styles from '@/app/site.module.css';

export type WritingItem = { title: string; date: string; href: string; external: boolean };

function WritingRow({ item }: { item: WritingItem }) {
  const content = (
    <>
      <span className={styles.postTitle}>
        {item.title}
        <span className={styles.postMarker} aria-hidden>{item.external ? '↗' : '→'}</span>
      </span>
      <span className={styles.postDate}>{item.date}</span>
    </>
  );
  return item.external
    ? <a href={item.href} className={styles.postRow} target="_blank" rel="noopener noreferrer">{content}</a>
    : <Link href={item.href} className={styles.postRow}>{content}</Link>;
}

/** Shows the first `featured` pieces, with a button for the rest. */
export default function WritingList({ items, featured }: { items: WritingItem[]; featured: number }) {
  const [expanded, setExpanded] = useState(false);
  const more = items.slice(featured);

  return (
    <>
      <ul className={styles.postList}>
        {items.slice(0, featured).map(item => (
          <li key={item.href} className={styles.post}><WritingRow item={item} /></li>
        ))}
        {expanded && more.map((item, index) => (
          <li
            key={item.href}
            className={`${styles.post} ${styles.projRevealed}`}
            style={{ '--reveal-index': index } as React.CSSProperties}
          >
            <WritingRow item={item} />
          </li>
        ))}
      </ul>
      {more.length > 0 && (
        <button
          type="button"
          className={styles.moreButton}
          aria-expanded={expanded}
          onClick={() => setExpanded(open => !open)}
        >
          {expanded ? 'show fewer' : `show ${more.length} more`} <span aria-hidden>{expanded ? '↑' : '↓'}</span>
        </button>
      )}
    </>
  );
}
