// Every write to the page lives here: the tiles, the ribbon, the numbers, the
// golden card, the feedback, the shake, the end screen and which screen is on.

import { ROUND_SECONDS } from './scoring.js';
import { rankTitleForScore } from './scoring.js';
import { longestWordIn } from './game-state.js';

const $ = (id) => document.getElementById(id);

const SCREEN_IDS = ['screen-howto', 'screen-play', 'screen-end'];

/** Show exactly one screen; the other two are hidden and not laid out. */
export function showScreen(name) {
  for (const id of SCREEN_IDS) {
    const el = $(id);
    if (el) el.hidden = id !== `screen-${name}`;
  }
  document.body.dataset.screen = name;
}

/** The current word in big letter tiles, tail tile marked and lit. */
export function renderCurrentWord(round) {
  const host = $('current-word');
  if (!host) return;
  const word = round.chain[round.chain.length - 1].word;
  const golden = round.goldenLetter;
  host.textContent = '';
  for (let i = 0; i < word.length; i++) {
    const tile = document.createElement('span');
    const isTail = i === word.length - 1;
    tile.className = 'tile';
    if (isTail) {
      tile.classList.add('tile-tail');
      if (word[i] === golden) tile.classList.add('tile-tail-golden');
      tile.setAttribute('aria-label', `${word[i]} — tail`);
    }
    tile.textContent = word[i];
    host.appendChild(tile);
  }
}

/** The chain along the bottom, first and last letters of every word marked. */
export function renderChainRibbon(round) {
  const host = $('chain-ribbon');
  if (!host) return;
  host.textContent = '';
  round.chain.forEach((link, index) => {
    const chip = document.createElement('div');
    chip.className = 'link-chip';
    if (link.start) chip.classList.add('link-start');
    if (link.golden) chip.classList.add('link-golden');

    const word = document.createElement('span');
    word.className = 'link-word';
    const letters = link.word.split('');
    const first = document.createElement('span');
    first.className = 'edge edge-head';
    first.textContent = letters[0];
    const last = document.createElement('span');
    last.className = 'edge edge-tail';
    last.textContent = letters[letters.length - 1];
    word.append(first, letters.slice(1, -1).join(''), last);
    chip.appendChild(word);

    const tag = document.createElement('span');
    tag.className = 'link-tag';
    tag.textContent = link.start ? 'START' : `+${link.points}`;
    chip.appendChild(tag);

    if (index < round.chain.length - 1) {
      const join = document.createElement('span');
      join.className = 'link-join';
      join.textContent = '→';
      chip.appendChild(join);
    }
    host.appendChild(chip);
  });
  host.scrollLeft = host.scrollWidth;
}

/** Score, links, best word, clock, current word, disc and golden card. */
export function renderHud(round) {
  const score = $('hud-score');
  if (score) score.textContent = String(round.score);
  const links = $('hud-links');
  if (links) links.textContent = String(round.links);
  const best = $('hud-best');
  if (best) best.textContent = round.bestWord === null ? '—' : round.bestWord.word;

  const left = Math.ceil(round.timeLeft);
  const fill = $('timebar-fill');
  if (fill) {
    fill.style.width = `${Math.max(0, Math.min(100, (round.timeLeft / ROUND_SECONDS) * 100))}%`;
    fill.classList.toggle('is-low', round.timeLeft <= 10);
  }
  const bar = $('timebar');
  if (bar) bar.setAttribute('aria-valuenow', String(left));
  const clock = $('timebar-label');
  if (clock) clock.textContent = `${left} SECONDS LEFT`;

  const disc = $('required-letter');
  if (disc) disc.textContent = round.requiredLetter;
  const prompt = $('required-prompt');
  if (prompt) prompt.textContent = `NEXT WORD STARTS WITH ${round.requiredLetter}`;

  const input = $('word-input');
  if (input) input.placeholder = `${round.requiredLetter}…`;

  renderCurrentWord(round);
  renderWordsLeft(round);
  renderHintButton(round);
  renderGoldenCard(round);
}

/** The live exit count under the disc, red and thin-iced at three or fewer. */
export function renderWordsLeft(round) {
  const host = $('words-left');
  if (!host) return;
  const { letter, total, golden } = round.wordsLeft;
  const thin = total <= 3;
  host.classList.toggle('is-thin', thin);
  host.textContent =
    `WORDS LEFT STARTING WITH ${letter}: ${total} · ${golden} END ON THE GOLDEN ${round.goldenLetter}` +
    (thin ? ' — THIN ICE' : '');
}

/** The hint button's label and disabled state, in all three of its moods. */
export function renderHintButton(round) {
  const button = $('hint-button');
  if (!button) return;
  if (round.wordsLeft.total === 0) {
    button.textContent = 'NO WORDS LEFT';
    button.disabled = true;
  } else if (round.hintsLeft <= 0) {
    button.textContent = 'HINT · NONE LEFT';
    button.disabled = true;
  } else {
    button.textContent = `HINT · ${round.hintsLeft} LEFT · −25 PTS`;
    button.disabled = false;
  }
}

/** The golden card: its letter, what it pays, and whether a streak is alive. */
export function renderGoldenCard(round) {
  const tile = $('golden-letter');
  if (tile) tile.textContent = round.goldenLetter;
  const payline = $('golden-payline');
  if (payline) {
    payline.textContent =
      `END YOUR WORD ON ${round.goldenLetter} — DOUBLE POINTS, +5 SECONDS`;
  }
  const streak = $('golden-streak');
  if (streak) {
    if (round.streak > 0) {
      const next = round.streak === 1 ? 3 : 4;
      streak.hidden = false;
      streak.textContent = `STREAK — NEXT GOLDEN PAYS ×${next}`;
    } else {
      streak.hidden = true;
      streak.textContent = '';
    }
  }
  const card = $('golden-card');
  if (card) card.classList.toggle('is-live', round.streak > 0);
}

/** One line of plain talk about the last move. */
export function showFeedback(message, kind = 'info') {
  const host = $('feedback');
  if (!host) return;
  host.textContent = message;
  host.className = 'feedback';
  if (kind) host.classList.add(`is-${kind}`);
}

/** The input jumps once so a rejected word is felt, not just read. */
export function shake() {
  const field = $('word-field');
  if (!field) return;
  field.classList.remove('shake');
  void field.offsetWidth;
  field.classList.add('shake');
}

/** The floating "+120 DEAD · GOLDEN TAIL ×3 · +5s" note beside the tiles. */
export function renderScoreNote(result, options = {}) {
  const note = $('score-note');
  if (!note) return;
  const parts = [`+${result.points} ${result.word}`];
  if (result.golden) parts.push(`GOLDEN TAIL ×${result.multiplier}`);
  parts.push(`+${result.timeBonus}s`);
  note.textContent = parts.join(' · ');
  note.classList.remove('is-visible', 'is-frozen');
  void note.offsetWidth;
  note.classList.add('is-visible');
  if (options.sticky) note.classList.add('is-frozen');
}

/** Clear the floating note between moves. */
export function clearScoreNote() {
  const note = $('score-note');
  if (!note) return;
  note.classList.remove('is-visible', 'is-frozen');
  note.textContent = '';
}

/** The closed round: score, rank, stats, and the whole chain with its points. */
export function renderEndScreen(round) {
  const score = $('end-score');
  if (score) score.textContent = String(round.score);
  const rank = $('end-rank');
  if (rank) rank.textContent = rankTitleForScore(round.score);

  const links = $('end-links');
  if (links) links.textContent = String(round.links);
  const longest = $('end-longest');
  if (longest) {
    const word = longestWordIn(round);
    longest.textContent = `${word} · ${word.length}`;
  }
  const golden = $('end-golden');
  if (golden) golden.textContent = String(round.goldenHits);
  const streak = $('end-streak');
  if (streak) streak.textContent = round.bestStreak === 0 ? 'NONE' : `×${round.bestStreak}`;

  const list = $('end-chain');
  if (list) {
    list.textContent = '';
    round.chain.forEach((link) => {
      const row = document.createElement('li');
      row.className = 'end-chain-row';
      if (link.start) row.classList.add('is-start');
      if (link.golden) row.classList.add('is-golden');

      const word = document.createElement('span');
      word.className = 'end-chain-word';
      word.textContent = link.word;

      const tag = document.createElement('span');
      tag.className = 'end-chain-tag';
      if (link.start) tag.textContent = 'START';
      else if (link.golden) tag.textContent = `+${link.points} · ×${link.multiplier}`;
      else tag.textContent = `+${link.points}`;

      row.append(word, tag);
      list.appendChild(row);
    });
  }
}

/** Everything the play screen shows at once. */
export function renderPlayScreen(round) {
  renderHud(round);
  renderChainRibbon(round);
}
