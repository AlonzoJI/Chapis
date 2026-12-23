'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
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
import { cueClip, nudgePlayback, playClip, stopMusic } from '@/app/lib/music';
import {
  getMusicChoice,
  getMusicChoiceOnServer,
  setMusicChoice,
  subscribeMusicChoice,
} from '@/app/lib/musicChoice';
import styles from './OpeningScreen.module.css';

const FADE_MS = 1200;
const QUESTION = 'music for the intro and idle mode?';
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
  const choice = useSyncExternalStore(subscribeMusicChoice, getMusicChoice, getMusicChoiceOnServer);
  const asking = choice === 'unanswered';
  const [leaving, setLeaving] = useState(false);
  const [typed, setTyped] = useTypewriter(QUESTION, !seen && asking);
  const doneTyping = typed >= QUESTION.length;
  const enterRef = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(asking);

  // The answer buttons go away once clicked; hand keyboard focus to enter.
  useEffect(() => {
    if (wasAsking.current && !asking) enterRef.current?.focus({ preventScroll: true });
    wasAsking.current = asking;
  }, [asking]);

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

  // Reloaded after saying yes: show the player ready to go, but let the
  // visitor press play, since there is no click to start it with.
  useEffect(() => {
    if (!seen && getMusicChoice() === 'yes') cueClip(OPENER.song, 'opening');
  }, [seen]);

  if (seen) return null;

  // Runs inside the click, so the browser lets the song start.
  const answer = (withMusic: boolean) => {
    setMusicChoice(withMusic ? 'yes' : 'no');
    if (withMusic) playClip(OPENER.song, 'opening');
  };

  // Changes the answer after the fact. Turning music on runs inside the
  // click, so the browser lets the song start.
  const toggleMusic = () => {
    if (choice === 'yes') {
      setMusicChoice('no');
      stopMusic();
    } else {
      setMusicChoice('yes');
      playClip(OPENER.song, 'opening');
    }
  };

  const enter = () => {
    if (leaving) return;
    stopMusic();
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
      onPointerDown={e => {
        // While typing, a click anywhere finishes the question. After a yes,
        // a click anywhere but the buttons retries music the browser blocked.
        if (asking && !doneTyping) setTyped(QUESTION.length);
        else if (choice === 'yes' && !(e.target instanceof Element && e.target.closest('button'))) nudgePlayback();
      }}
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
      <div className={`${styles.scrim} ${asking ? '' : styles.scrimLight}`} aria-hidden />
      <p className={styles.name}>jared alonzo</p>

      <div className={`${styles.prompt} ${asking ? '' : styles.gone}`} role="group" aria-labelledby="opening-question" inert={!asking}>
        <p className={styles.question}>
          <span id="opening-question" className={styles.srOnly}>{QUESTION}</span>
          <span aria-hidden>
            {QUESTION.slice(0, typed)}
            <span className={`${styles.caret} ${doneTyping ? styles.caretIdle : ''}`} />
          </span>
        </p>
        <div className={`${styles.reveal} ${doneTyping ? styles.revealShown : ''}`} inert={!doneTyping}>
          <div className={styles.choices}>
            <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => answer(true)}>
              yes, play music
            </button>
            <button type="button" className={styles.button} onClick={() => answer(false)}>
              no, keep it quiet
            </button>
          </div>
          <p className={styles.song}>
            <span aria-hidden>♪ </span>{song.title}, {song.artist}
          </p>
        </div>
      </div>

      <div className={`${styles.controls} ${asking ? '' : styles.controlsShown}`} inert={asking}>
        <button ref={enterRef} type="button" className={`${styles.button} ${styles.primary}`} onClick={enter} aria-label="enter the site">
          enter
        </button>
        <button type="button" className={styles.button} onClick={onIdle} aria-label="idle: open the painting gallery">
          idle
        </button>
        <button type="button" className={styles.button} onClick={toggleMusic} aria-pressed={choice === 'yes'}>
          {choice === 'yes' ? 'music off' : 'music on'}
        </button>
      </div>
    </div>
  );
}
