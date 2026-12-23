'use client';

import Image from 'next/image';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { OPENER } from '@/data/collection';
import {
  getOpeningSeen,
  getOpeningSeenOnServer,
  markOpeningSeen,
  OPENING_LEAVING_CLASS,
  subscribeOpeningSeen,
} from '@/app/lib/openingSeen';
import { paintingAlt, paintingImageStyle } from '@/app/lib/framing';
import { holdInert } from '@/app/lib/inertBackground';
import { playClip, setMuted } from '@/app/lib/music';
import styles from './OpeningScreen.module.css';

const FADE_MS = 1200;
const QUESTION = 'want some music while you look around?';
/** Pause before the first letter, so the painting lands first. */
const TYPE_DELAY_MS = 700;
const TYPE_STEP_MS = 38;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Types `text` one letter at a time. Returns how many letters are showing. */
function useTypewriter(text: string, active: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion()) {
      const id = window.setTimeout(() => setCount(text.length), 0);
      return () => window.clearTimeout(id);
    }
    let shown = 0;
    let stepTimer = 0;
    const step = () => {
      shown += 1;
      setCount(shown);
      if (shown < text.length) stepTimer = window.setTimeout(step, TYPE_STEP_MS);
    };
    const startTimer = window.setTimeout(step, TYPE_DELAY_MS);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(stepTimer);
    };
  }, [text, active]);
  return [count, setCount] as const;
}

export default function OpeningScreen({ onIdle }: { onIdle: () => void }) {
  const seen = useSyncExternalStore(subscribeOpeningSeen, getOpeningSeen, getOpeningSeenOnServer);
  const [leaving, setLeaving] = useState(false);
  const [typed, setTyped] = useTypewriter(QUESTION, !seen);
  const doneTyping = typed >= QUESTION.length;

  // Keep the page underneath from scrolling or taking keyboard focus while
  // the opening screen is up.
  useEffect(() => {
    if (seen) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    const release = holdInert('opening');
    return () => {
      html.style.overflow = previous;
      release();
    };
  }, [seen]);

  if (seen) return null;

  // Runs inside the click, so the browser lets the song start.
  const enter = (withMusic: boolean) => {
    if (leaving) return;
    if (withMusic) playClip(OPENER.song, 'docked');
    else setMuted(true);
    document.documentElement.classList.add(OPENING_LEAVING_CLASS);
    setLeaving(true);
    window.setTimeout(markOpeningSeen, prefersReducedMotion() ? 0 : FADE_MS);
  };

  const p = OPENER.painting;
  const song = OPENER.song;

  return (
    <div
      className={`${styles.screen} ${leaving ? styles.isLeaving : ''}`}
      data-behind="gallery"
      // A click anywhere while the question is typing finishes it.
      onPointerDown={() => { if (!doneTyping) setTyped(QUESTION.length); }}
    >
      <Image
        src={p.image}
        alt={paintingAlt(p)}
        fill
        sizes="100vw"
        quality={85}
        preload
        style={paintingImageStyle(p)}
      />
      <div className={styles.scrim} aria-hidden />
      <p className={styles.name}>jared alonzo</p>
      <button type="button" className={styles.idle} onClick={onIdle} aria-label="idle: open the painting gallery">
        idle
      </button>

      <div className={styles.prompt} role="group" aria-labelledby="opening-question">
        <p className={styles.question}>
          <span id="opening-question" className={styles.srOnly}>{QUESTION}</span>
          <span aria-hidden>
            {QUESTION.slice(0, typed)}
            <span className={`${styles.caret} ${doneTyping ? styles.caretIdle : ''}`} />
          </span>
        </p>
        <div className={`${styles.reveal} ${doneTyping ? styles.revealShown : ''}`} inert={!doneTyping}>
          <div className={styles.choices}>
            <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => enter(true)}>
              yes, with music
            </button>
            <button type="button" className={styles.button} onClick={() => enter(false)}>
              no, just enter
            </button>
          </div>
          <p className={styles.song}>
            <span aria-hidden>♪ </span>{song.title}, {song.artist}
          </p>
        </div>
      </div>
    </div>
  );
}
