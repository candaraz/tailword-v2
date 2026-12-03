// Rules of the chain, kept away from the screen. Every question here can be
// asked before a word is ever scored: is it long enough, does it start on the
// letter the last word left behind, is it in our list, has it been played.

import { WORD_LIST, WORD_SET } from './word-list.js';

/** Trim and uppercase; the game only ever compares uppercase letters. */
export function normalizeWord(raw) {
  return String(raw ?? '').trim().toUpperCase();
}

/** The tail of a word: the letter the next word has to start on. */
export function tailOf(word) {
  const clean = normalizeWord(word);
  return clean.length === 0 ? '' : clean[clean.length - 1];
}

/** True when `word` opens with `letter`. */
export function startsWithRequiredLetter(word, letter) {
  const clean = normalizeWord(word);
  const head = normalizeWord(letter);
  return head.length > 0 && clean.startsWith(head);
}

/** True when the word is one of the list's own words. */
export function isKnownWord(word) {
  return WORD_SET.has(normalizeWord(word));
}

/** Three letters or more. */
export function isLongEnough(word) {
  return normalizeWord(word).length >= 3;
}

/** True when this word has already been played in the round (start word included). */
export function alreadyInChain(word, chainWords) {
  const clean = normalizeWord(word);
  return (chainWords ?? []).some((played) => normalizeWord(played) === clean);
}

/** True when the word's last letter is the round's golden letter. */
export function endsOnGoldenLetter(word, goldenLetter) {
  return tailOf(word) === normalizeWord(goldenLetter);
}

/**
 * The plain-words reason a word cannot be played, or null when it can.
 * Length is checked first, then the chain rule, then the list, then repeats.
 */
export function rejectionFor(word, { requiredLetter, chainWords, goldenLetter } = {}) {
  const clean = normalizeWord(word);
  if (!isLongEnough(clean)) return 'TOO SHORT — 3+ LETTERS';
  if (!startsWithRequiredLetter(clean, requiredLetter)) {
    return `MUST START WITH ${normalizeWord(requiredLetter)}`;
  }
  if (!isKnownWord(clean)) return 'NOT A WORD WE KNOW';
  if (alreadyInChain(clean, chainWords)) return 'ALREADY IN THIS CHAIN';
  if (goldenLetter !== undefined && !endsOnGoldenLetter(clean, goldenLetter)) {
    // Not a rejection: a word off the golden tail is always legal.
    return null;
  }
  return null;
}

/** Every list word starting with `letter` that this round has not used yet. */
export function unusedWordsStartingWith(letter, usedWords = []) {
  const head = normalizeWord(letter);
  const used = new Set((usedWords ?? []).map(normalizeWord));
  return WORD_LIST.filter((word) => word.startsWith(head) && !used.has(word));
}

/**
 * The exits left from a letter: how many unused words begin with it, and how
 * many of those land on the golden tail.
 */
export function wordsLeftForLetter(letter, usedWords = [], goldenLetter = '') {
  const open = unusedWordsStartingWith(letter, usedWords);
  const golden = normalizeWord(goldenLetter);
  return {
    letter: normalizeWord(letter),
    total: open.length,
    golden: open.filter((word) => endsOnGoldenLetter(word, golden)).length,
    words: open,
  };
}

/**
 * Pick a hint: a legal word for the required letter, preferring one that ends
 * on the golden letter, then the longest, then the first in the list.
 */
export function hintWordFor({ requiredLetter, usedWords = [], goldenLetter = '' } = {}) {
  const open = unusedWordsStartingWith(requiredLetter, usedWords);
  if (open.length === 0) return null;
  const goldenFirst = open
    .filter((word) => endsOnGoldenLetter(word, goldenLetter))
    .sort((a, b) => b.length - a.length || WORD_LIST.indexOf(a) - WORD_LIST.indexOf(b));
  const pick = goldenFirst.length > 0
    ? goldenFirst[0]
    : [...open].sort((a, b) => b.length - a.length || WORD_LIST.indexOf(a) - WORD_LIST.indexOf(b))[0];
  return { word: pick, golden: endsOnGoldenLetter(pick, goldenLetter) };
}
