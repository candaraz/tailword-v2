import { createRound, applyWord, useHint, tickTimer, isRoundOver } from './game-state.js';
import { createSound } from './sound.js';
import * as render from './render-game.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let round = createRound();
const sound = createSound();
let timerHandle = null;
let soundOn = true;
let frozen = false;

function stopTimer() {
  if (timerHandle !== null) {
    clearInterval(timerHandle);
    timerHandle = null;
  }
}

function startTimer() {
  stopTimer();
  if (frozen) return;
  let last = performance.now();
  timerHandle = setInterval(() => {
    if (frozen) return;
    const now = performance.now();
    const delta = (now - last) / 1000;
    last = now;
    tickTimer(round, delta);
    render.renderHud(round);
    if (isRoundOver(round)) {
      stopTimer();
      round.over = true;
      render.renderEndScreen(round);
      render.showScreen('end');
      sound.end();
    }
  }, 250);
}

function submitWord() {
  const input = document.getElementById('word-input');
  const raw = input.value;
  if (raw.trim() === '') return;
  sound.tick();
  const result = applyWord(round, raw);
  input.value = '';
  if (!result.ok) {
    render.showFeedback(result.message, 'bad');
    render.shake();
    sound.reject();
    return;
  }
  render.renderPlayScreen(round);
  render.renderScoreNote(result, { sticky: false });
  window.clearTimeout(submitWord._noteTimer);
  submitWord._noteTimer = window.setTimeout(() => render.clearScoreNote(), 2600);
  if (result.deadEnd) {
    render.showFeedback(
      `${result.word} ACCEPTED — NO WORD STARTS WITH ${round.requiredLetter} IN OUR LIST — THE CHAIN DIES HERE`,
      'bad',
    );
  } else {
    render.showFeedback(result.message, 'good');
  }
  sound[result.golden ? 'golden' : 'accept']();
}

function startNewRound() {
  round = createRound();
  frozen = false;
  render.showScreen('play');
  render.renderPlayScreen(round);
  render.showFeedback(`TYPE A WORD STARTING WITH ${round.requiredLetter}.`, 'info');
  render.clearScoreNote();
  startTimer();
}

function buildScene() {
  if (shot === null || shot === 'howto') {
    render.showScreen('howto');
    return;
  }
  if (shot === 'play') {
    round = createRound({ startWord: 'GARDEN', goldenLetter: 'D', timeLeft: 60 });
    for (const word of ['NEST', 'TRAIL', 'LEMON', 'NIGHT']) {
      const result = applyWord(round, word);
      if (!result.ok) throw new Error(`staged illegal word: ${word} — ${result.message}`);
    }
    round.timeLeft = 38;
    round.over = false;
    frozen = true;
    render.showScreen('play');
    render.renderPlayScreen(round);
    render.showFeedback(`TYPE A WORD STARTING WITH ${round.requiredLetter}.`, 'info');
    render.clearScoreNote();
    return;
  }
  if (shot === 'golden') {
    round = createRound({ startWord: 'GARDEN', goldenLetter: 'D', timeLeft: 60 });
    for (const word of ['NEST', 'TRAIL', 'LEMON', 'NIGHT', 'THREAD', 'DEAD']) {
      const result = applyWord(round, word);
      if (!result.ok) throw new Error(`staged illegal word: ${word} — ${result.message}`);
    }
    round.timeLeft = 38;
    round.over = false;
    frozen = true;
    render.showScreen('play');
    render.renderPlayScreen(round);
    render.renderScoreNote(
      { word: 'DEAD', points: 120, golden: true, multiplier: 3, timeBonus: 5 },
      { sticky: true },
    );
    render.showFeedback('DEAD ACCEPTED · GOLDEN TAIL ×3 · +120 PTS · +5s', 'good');
    return;
  }
  if (shot === 'end') {
    round = createRound({ startWord: 'GARDEN', goldenLetter: 'D', timeLeft: 60 });
    for (const word of ['NEST', 'TRAIL', 'LEMON', 'NIGHT', 'THREAD', 'DEAD',
      'DIAMOND', 'DUNE', 'EAGLE', 'EMBER', 'RIBBON', 'NOODLE']) {
      const result = applyWord(round, word);
      if (!result.ok) throw new Error(`staged illegal word: ${word} — ${result.message}`);
    }
    round.timeLeft = 0;
    round.over = true;
    frozen = true;
    render.renderEndScreen(round);
    render.showScreen('end');
    return;
  }
  render.showScreen('howto');
}

// Wiring
const startButton = document.getElementById('start-button');
if (startButton) startButton.addEventListener('click', startNewRound);
const playAgain = document.getElementById('play-again');
if (playAgain) playAgain.addEventListener('click', startNewRound);

const form = document.getElementById('word-form');
if (form) form.addEventListener('submit', (event) => {
  event.preventDefault();
  submitWord();
});

const wordInput = document.getElementById('word-input');
if (wordInput) wordInput.addEventListener('keydown', (event) => {
  if (event.key.length === 1 || event.key === 'Backspace') sound.tick();
});

const hintButton = document.getElementById('hint-button');
if (hintButton) hintButton.addEventListener('click', () => {
  sound.tick();
  const result = useHint(round);
  if (!result.ok) {
    render.showFeedback(result.message, 'bad');
    sound.reject();
    return;
  }
  render.renderPlayScreen(round);
  render.renderHintButton(round);
  render.showFeedback(result.message, 'hint');
});

const soundToggle = document.getElementById('sound-toggle');
if (soundToggle) {
  soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    sound.setEnabled(soundOn);
    soundToggle.textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && document.body.dataset.screen === 'howto') {
    event.preventDefault();
    startNewRound();
  }
});

buildScene();
