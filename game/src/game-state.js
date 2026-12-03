// The round itself: dealt, played, hinted and timed. Pure logic, no DOM, so the
// staged screenshots can replay real moves through exactly the same code path.

import { START_WORDS, GOLDEN_LETTERS } from './word-list.js';
import {
  normalizeWord,
  tailOf,
  rejectionFor,
  endsOnGoldenLetter,
  wordsLeftForLetter,
  hintWordFor,
} from './chain-rules.js';
import {
  ROUND_SECONDS,
  HINTS_PER_ROUND,
  HINT_COST,
  goldenMultiplierForStreak,
  scoreWord,
  timeBonusForWord,
} from './scoring.js';

function pick(list, random) {
  return list[Math.floor(random() * list.length) % list.length];
}

/** Every word played this round, the start word first. */
export function playedWords(round) {
  return round.chain.map((link) => link.word);
}

/**
 * Deal a round: a start word from the list, a golden letter for the whole round,
 * a full clock and three hints. Everything can be overridden for a staged scene.
 */
export function createRound(options = {}) {
  const random = options.random ?? Math.random;
  const startWord = normalizeWord(options.startWord ?? pick(START_WORDS, random));
  const goldenLetter = normalizeWord(options.goldenLetter ?? pick(GOLDEN_LETTERS, random));
  const timeLeft = Math.min(
    ROUND_SECONDS,
    Math.max(0, options.timeLeft ?? ROUND_SECONDS),
  );
  const round = {
    startWord,
    goldenLetter,
    requiredLetter: tailOf(startWord),
    chain: [{ word: startWord, points: 0, golden: false, multiplier: 1, streak: 0, start: true }],
    score: 0,
    links: 0,
    hintsLeft: HINTS_PER_ROUND,
    timeLeft,
    streak: 0,
    goldenHits: 0,
    bestStreak: 0,
    bestWord: null,
    wordsLeft: { letter: '', total: 0, golden: 0, words: [] },
    over: timeLeft === 0,
  };
  round.wordsLeft = wordsLeftForLetter(round.requiredLetter, playedWords(round), round.goldenLetter);
  return round;
}

/**
 * Play a word. On a rejection the round is left untouched and the result names
 * the rule that broke. On an acceptance the round moves on: points, streak,
 * clock, chain and the exits left for the next letter.
 */
export function applyWord(round, raw) {
  const word = normalizeWord(raw);
  if (round.over) return { ok: false, message: 'THE ROUND IS OVER', reason: 'over' };

  const chainWords = playedWords(round);
  const rejection = rejectionFor(word, {
    requiredLetter: round.requiredLetter,
    chainWords,
    goldenLetter: round.goldenLetter,
  });
  if (rejection !== null) return { ok: false, message: rejection, reason: 'rule' };

  const golden = endsOnGoldenLetter(word, round.goldenLetter);
  const streak = golden ? round.streak + 1 : 0;
  const multiplier = golden ? goldenMultiplierForStreak(streak) : 1;
  const points = scoreWord(word, multiplier);
  const timeBonus = timeBonusForWord(golden);

  round.score += points;
  round.links += 1;
  round.streak = streak;
  if (golden) {
    round.goldenHits += 1;
    round.bestStreak = Math.max(round.bestStreak, multiplier);
  }
  round.timeLeft = Math.min(ROUND_SECONDS, round.timeLeft + timeBonus);
  round.chain.push({ word, points, golden, multiplier, streak, start: false });
  if (round.bestWord === null || points > round.bestWord.points) {
    round.bestWord = { word, points };
  }
  round.requiredLetter = tailOf(word);
  round.wordsLeft = wordsLeftForLetter(round.requiredLetter, playedWords(round), round.goldenLetter);

  return {
    ok: true,
    word,
    points,
    golden,
    multiplier,
    streak,
    timeBonus,
    deadEnd: round.wordsLeft.total === 0,
    message: golden
      ? `${word} ACCEPTED · GOLDEN TAIL ×${multiplier} · +${points} PTS · +${timeBonus}s`
      : `${word} ACCEPTED · +${points} PTS · +${timeBonus}s`,
  };
}

/**
 * Spend one hint: a legal word for the required letter, golden tail first, then
 * the longest. It only suggests, and it costs points and one of the three hints.
 */
export function useHint(round) {
  if (round.over) return { ok: false, message: 'THE ROUND IS OVER' };
  if (round.wordsLeft.total === 0) return { ok: false, message: 'NO WORDS LEFT' };
  if (round.hintsLeft <= 0) return { ok: false, message: 'HINT · NONE LEFT' };

  const pick = hintWordFor({
    requiredLetter: round.requiredLetter,
    usedWords: playedWords(round),
    goldenLetter: round.goldenLetter,
  });
  if (pick === null) return { ok: false, message: 'NO WORDS LEFT' };

  round.hintsLeft -= 1;
  round.score = Math.max(0, round.score - HINT_COST);

  return {
    ok: true,
    word: pick.word,
    cost: HINT_COST,
    hintsLeft: round.hintsLeft,
    message: pick.golden
      ? `HINT: TRY ${pick.word} — IT ENDS ON THE GOLDEN ${round.goldenLetter}`
      : `HINT: TRY ${pick.word} — A SAFE LINK`,
  };
}

/** Take seconds off the clock; never below zero, and the round ends at zero. */
export function tickTimer(round, seconds = 1) {
  round.timeLeft = Math.max(0, round.timeLeft - Math.max(0, seconds));
  if (round.timeLeft === 0) round.over = true;
  return round.timeLeft;
}

/** True once the clock has run out. */
export function isRoundOver(round) {
  return round.over || round.timeLeft <= 0;
}

/** Longest word played this round. */
export function longestWordIn(round) {
  return round.chain.reduce(
    (best, link) => (link.word.length > best.length ? link.word : best),
    round.startWord,
  );
}
