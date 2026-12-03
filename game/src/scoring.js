// Numbers of the game: what a word pays, what a golden tail pays, what a hint
// costs, and the titles handed out when the chain closes. No state lives here.

export const POINTS_PER_LETTER = 10;
export const TIME_BONUS = 2;
export const GOLDEN_TIME_BONUS = 5;
export const HINT_COST = 25;
export const HINTS_PER_ROUND = 3;
export const ROUND_SECONDS = 60;

/**
 * The multiplier a golden word pays, given how many golden endings it makes in
 * a row (1 is the first of a run, 2 the second, 3 and beyond the rest).
 */
export function goldenMultiplierForStreak(streak) {
  const run = Math.max(1, Math.trunc(streak));
  if (run === 1) return 2;
  if (run === 2) return 3;
  return 4;
}

/** A word's points: ten per letter, times the multiplier it earned. */
export function scoreWord(word, multiplier = 1) {
  const letters = String(word ?? '').replace(/[^A-Za-z]/g, '').length;
  return letters * POINTS_PER_LETTER * multiplier;
}

/** Seconds given back by a word: two, or seven when it ends on the golden tail. */
export function timeBonusForWord(isGolden) {
  return TIME_BONUS + (isGolden ? GOLDEN_TIME_BONUS : 0);
}

/** The title on the round-end screen. */
export function rankTitleForScore(score) {
  if (score < 200) return 'First Link';
  if (score < 400) return 'Chain Keeper';
  if (score < 650) return 'Word Weaver';
  if (score < 900) return 'Golden Tongue';
  return 'Tail Master';
}
