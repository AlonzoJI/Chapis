import ArrivalScroll from './components/ArrivalScroll';
import ExperienceTabs from './components/ExperienceTabs';
import IdleController from './components/IdleController';
import IdleLink from './components/IdleLink';
import ProjectList from './components/ProjectList';
import SectionLink from './components/SectionLink';
import VisitorMap from './components/VisitorMap';
import WritingList, { type WritingItem } from './components/WritingList';
import styles from './site.module.css';
import { FEATURED_WRITING_COUNT, WRITING, getPost, type WritingEntry } from '@/data/posts';
import {
  CLOSING_LINE,
  CONTACT,
  CONTACT_INTRO,
  FEATURED_PROJECT_COUNT,
  INVOLVEMENT,
  PROFILE,
  PROGRAMS,
  PROJECTS,
  RESEARCH,
  TEACHING,
  WORK,
} from '@/data/site';

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} tabIndex={-1} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

/** Resolved on the server so the full post text stays out of the browser bundle. */
function toWritingItem(entry: WritingEntry): WritingItem {
  if ('href' in entry) return { ...entry, external: true };
  const post = getPost(entry.slug);
  if (!post) throw new Error(`WRITING lists an unknown post: ${entry.slug}`);
  return { title: post.title, date: post.date, href: `/writing/${post.slug}`, external: false };
}

export default function Home() {
  return (
    <>
      <IdleController />
      <ArrivalScroll />

      <main className={`${styles.page} ${styles.home}`} data-behind="opening gallery">
        <header id="about" tabIndex={-1} className={styles.intro}>
          <div className={styles.introHead}>
            <h1 className={styles.name}>{PROFILE.name}</h1>
            <span className={styles.location}>{PROFILE.location}</span>
          </div>
          <div className={styles.bio}>
            {PROFILE.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <a className={styles.cta} href={PROFILE.cta.href} target="_blank" rel="noopener noreferrer">
            {PROFILE.cta.label} <span aria-hidden>→</span>
          </a>
          <SectionLink className={styles.scrollCue} section="experience">
            learn more about me :) <span aria-hidden>↓</span>
          </SectionLink>
        </header>

        <Section id="experience" title="Experience">
          <ExperienceTabs
            tabs={[
              { id: 'work', label: 'Work', items: WORK },
              { id: 'involvement', label: 'Involvement', items: INVOLVEMENT },
              { id: 'programs', label: 'Programs', items: PROGRAMS },
              { id: 'research', label: 'Research', items: RESEARCH },
              { id: 'teaching', label: 'Teaching', items: TEACHING },
            ]}
          />
        </Section>

        <Section id="projects" title="Projects">
          <ProjectList projects={PROJECTS} featured={FEATURED_PROJECT_COUNT} />
        </Section>

        <Section id="writing" title="Writing">
          <WritingList items={WRITING.map(toWritingItem)} featured={FEATURED_WRITING_COUNT} />
        </Section>

        <Section id="last-visitor" title="Last Visitor">
          <VisitorMap />
        </Section>

        <Section id="contact" title="Contact">
          <p className={styles.contactIntro}>{CONTACT_INTRO}</p>
          <div className={styles.contactGrid}>
            {CONTACT.map(link => (
              <a key={link.label} className={styles.contactCard} href={link.href} target="_blank" rel="noopener noreferrer">
                <span className={styles.ccLabel}>{link.label}</span>
                <span className={styles.ccValue}>{link.value}</span>
                <span className={styles.ccAction}>{link.action} →</span>
              </a>
            ))}
          </div>
        </Section>

        <footer className={styles.footer}>
          <nav className={styles.footerLinks} aria-label="Footer">
            <SectionLink className={styles.footerLink} section="about">About</SectionLink>
            <SectionLink className={styles.footerLink} section="contact">Contact</SectionLink>
            <IdleLink className={styles.footerLink} />
          </nav>
          <span>{CLOSING_LINE}</span>
        </footer>
      </main>
    </>
  );
}
