'use client';

import { useState } from 'react';
import type { Project } from '@/data/site';
import styles from '@/app/site.module.css';

function ProjectRow({ project, className, style }: { project: Project; className?: string; style?: React.CSSProperties }) {
  return (
    <li className={className} style={style}>
      <a className={styles.projRow} href={project.link} target="_blank" rel="noopener noreferrer">
        <span className={styles.projHead}>
          <span className={styles.projName}>
            {project.name}<span className={styles.projArrow} aria-hidden>{'\u00a0'}↗</span>
          </span>
          <span className={styles.projYear}>{project.year}</span>
        </span>
        <span className={styles.projDesc}>{project.desc}</span>
        <span className={styles.projTags}>{project.tags.join(', ')}</span>
      </a>
    </li>
  );
}

/** Shows the first `featured` projects, with a button for the rest. */
export default function ProjectList({ projects, featured }: { projects: Project[]; featured: number }) {
  const [expanded, setExpanded] = useState(false);
  const shown = projects.slice(0, featured);
  const more = projects.slice(featured);

  return (
    <>
      <ul className={styles.projList}>
        {shown.map(project => <ProjectRow key={project.name} project={project} />)}
        {expanded && more.map((project, index) => (
          <ProjectRow
            key={project.name}
            project={project}
            className={styles.projRevealed}
            style={{ '--reveal-index': index } as React.CSSProperties}
          />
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
