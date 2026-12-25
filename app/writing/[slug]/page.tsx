import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import BackToSection from '@/app/components/BackToSection';
import SectionLink from '@/app/components/SectionLink';
import styles from '../../site.module.css';
import { POSTS, blockText, getPost, type Block, type Inline } from '@/data/posts';

export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map(post => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<'/writing/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const firstParagraph = post.paragraphs.find(block => typeof block === 'string' || Array.isArray(block));
  const description = post.lede ?? (firstParagraph ? blockText(firstParagraph) : undefined);
  return {
    title: `${post.title} | Jared Alonzo`,
    description,
    openGraph: {
      title: post.title,
      description,
      url: `/writing/${post.slug}`,
      type: 'article',
    },
  };
}

function InlineText({ parts }: { parts: Inline[] }) {
  return parts.map((part, i) => {
    if (typeof part === 'string') return part;
    if ('note' in part) {
      return (
        <sup key={i} className={styles.noteRef}>
          <span id={`note-ref-${part.note}`} tabIndex={-1}>
            <SectionLink section={`note-${part.note}`} label={`Note ${part.note}`}>{part.note}</SectionLink>
          </span>
        </sup>
      );
    }
    if ('code' in part) return <code key={i} className={styles.inlineCode}>{part.code}</code>;
    return <a key={i} href={part.href} target="_blank" rel="noopener noreferrer">{part.text}</a>;
  });
}

function PostBlock({ block }: { block: Block }) {
  if (typeof block === 'string') return <p>{block}</p>;
  if (Array.isArray(block)) return <p><InlineText parts={block} /></p>;
  if ('heading' in block) return <h2 className={styles.postHeading}>{block.heading}</h2>;
  if ('code' in block) return <pre className={styles.codeBlock}><code>{block.code}</code></pre>;
  return (
    <p>
      {block.lines.map((line, i) => (
        <span key={line}>{i > 0 && <br />}{line}</span>
      ))}
    </p>
  );
}

export default async function WritingPage({ params }: PageProps<'/writing/[slug]'>) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <main className={styles.page}>
      <BackToSection section="writing" className={styles.back}>← All writing</BackToSection>

      <article>
        <header className={styles.articleHead}>
          <h1 className={styles.articleTitle}>{post.title}</h1>
          <span className={styles.postDate}>{post.date}</span>
        </header>

        {post.hero && (
          <div className={styles.postHero}>
            <Image src={post.hero} alt="" fill priority sizes="(max-width: 640px) 100vw, 640px" />
          </div>
        )}

        <div className={styles.postContent}>
          {post.lede && <p className={styles.lede}>{post.lede}</p>}
          {post.paragraphs.map((block, i) => <PostBlock key={i} block={block} />)}
        </div>

        {post.notes && (
          <ol className={styles.postNotes}>
            {post.notes.map((note, i) => (
              <li key={i} id={`note-${i + 1}`} tabIndex={-1}>
                <InlineText parts={note} />{' '}
                <SectionLink section={`note-ref-${i + 1}`} label={`Back to note ${i + 1} in the text`}>↩</SectionLink>
              </li>
            ))}
          </ol>
        )}
      </article>

      <footer className={styles.articleFoot}>
        <BackToSection section="writing" className={styles.back}>← Back to Jared Alonzo</BackToSection>
      </footer>
    </main>
  );
}
