// The visitor's answer to "music for the intro and idle mode?", kept for the
// browser session. Read it with useSyncExternalStore; the server and the first
// client render both see 'unanswered'.

import { setMuted } from './music';

export type MusicChoice = 'unanswered' | 'yes' | 'no';

const KEY = 'chapis_music_choice_v1';
const listeners = new Set<() => void>();
/** Fallback for when sessionStorage is blocked. */
let answeredThisLoad: MusicChoice = 'unanswered';

export function subscribeMusicChoice(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getMusicChoice(): MusicChoice {
  try {
    const stored = sessionStorage.getItem(KEY);
    if (stored === 'yes' || stored === 'no') return stored;
  } catch {
    // Blocked storage: fall through to this page load's answer.
  }
  return answeredThisLoad;
}

export const getMusicChoiceOnServer = (): MusicChoice => 'unanswered';

/** Saves the answer and mutes or unmutes the idle gallery to match. */
export function setMusicChoice(choice: 'yes' | 'no') {
  answeredThisLoad = choice;
  try {
    sessionStorage.setItem(KEY, choice);
  } catch {
    // Blocked storage: answeredThisLoad keeps it until the page reloads.
  }
  setMuted(choice === 'no');
  listeners.forEach(listener => listener());
}

/** On load, a "no" from earlier in the session keeps the idle gallery muted. */
export function applyStoredMusicChoice() {
  if (getMusicChoice() === 'no') setMuted(true);
}

/** The gallery's mute button: flips the saved answer so it sticks for the session. */
export function toggleMusicChoice() {
  setMusicChoice(getMusicChoice() === 'no' ? 'yes' : 'no');
}
