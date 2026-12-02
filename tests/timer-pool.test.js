const test = require('node:test');
const assert = require('node:assert/strict');
const Timer = require('../js/timer.js');
const Sessions = require('../js/sessions.js');
const Pool = require('../js/pool.js');

const MIN = 60000;
const PHASES = [{ label: 'Trabajo', minutes: 25, work: true }, { label: 'Pausa', minutes: 5, work: false }];

test('timer counts down and pausing freezes it', () => {
  let t = Timer.create({ kind: 'pomodoro', phases: PHASES }, 0);
  assert.equal(Timer.remainingMs(t, 10 * MIN), 15 * MIN);
  t = Timer.pause(t, 10 * MIN);
  assert.equal(Timer.remainingMs(t, 50 * MIN), 15 * MIN);
  t = Timer.resume(t, 50 * MIN);
  assert.equal(Timer.remainingMs(t, 55 * MIN), 10 * MIN);
});

test('advancing counts only work phases as study time', () => {
  let t = Timer.create({ kind: 'pomodoro', phases: PHASES }, 0);
  t = Timer.advance(t, 30 * MIN); // the 25-min phase ran over: counts 25
  t = Timer.advance(t, 35 * MIN);
  assert.equal(Timer.workMs(t, 35 * MIN), 25 * MIN);
  assert.equal(t.done, true);
});

test('a looping timer wraps to the first phase and counts cycles', () => {
  let t = Timer.create({ kind: 'pomodoro', phases: PHASES, loop: true }, 0);
  t = Timer.advance(Timer.advance(t, 25 * MIN), 30 * MIN);
  assert.equal(t.index, 0);
  assert.equal(t.cycle, 2);
  assert.equal(t.done, false);
});

test('a stopwatch phase has no remaining time and counts up', () => {
  const t = Timer.create({ kind: 'libre', phases: [{ label: 'Libre', minutes: null, work: true }] }, 0);
  assert.equal(Timer.remainingMs(t, 5 * MIN), null);
  assert.equal(Timer.workMs(t, 5 * MIN), 5 * MIN);
});

test('normalize ignores accents, case and extra spaces', () => {
  assert.equal(Pool.normalize('  Árbol   CORAZÓN '), 'arbol corazon');
});

test('buildPool joins cards and multiple choice exam questions of a subject', () => {
  const state = {
    cards: [{ id: '1', subjectId: 's', front: 'f', back: 'b', lapses: 0 }, { id: '2', subjectId: 'x', front: 'g', back: 'c', lapses: 0 }],
    exams: [{ id: 'e', subjectId: 's', questions: [
      { n: 1, text: '¿Q?', options: [{ key: 'a', text: 'Sí' }, { key: 'b', text: 'No' }], answer: 'b' },
      { n: 2, text: 'Abierta', options: null, answer: null },
    ] }],
  };
  assert.deepEqual(Pool.buildPool(state, 's').map(i => [i.prompt, i.answer]), [['f', 'b'], ['¿Q?', 'No']]);
});

test('choices include the right answer once and no repeated options', () => {
  const pool = ['A', 'B', 'C', 'D', 'E', 'B'].map((answer, i) => ({ id: String(i), prompt: `p${i}`, answer }));
  const options = Pool.choices(pool[0], pool, 4);
  assert.equal(options.length, 4);
  assert.equal(options.filter(o => o === 'A').length, 1);
  assert.equal(new Set(options).size, 4);
});

test('maskAnswer hides unguessed letters, ignoring accents, and keeps spaces', () => {
  assert.equal(Pool.maskAnswer('Ácido úrico', new Set(['a', 'u'])), 'Á____ ú____');
  assert.equal(Pool.isSolved('Sí', new Set(['s', 'i'])), true);
});

test('weeklyQuiz puts the most failed cards first and respects the size', () => {
  const cards = Array.from({ length: 30 }, (_, i) => ({ id: String(i), subjectId: 's', front: `f${i}`, back: `b${i}`, lapses: i === 7 ? 5 : 0, lastReview: '2026-11-28' }));
  const quiz = Pool.weeklyQuiz({ cards, exams: [] }, '2026-11-30', 15, () => 0.5);
  assert.equal(quiz.length, 15);
  assert.ok(quiz.some(q => q.prompt === 'f7'));
});

test('endless phases alternate study and rest with a long rest closing each round', () => {
  const phases = Sessions.endlessPhases({ work: 45, rest: 10, longRest: 30, every: 3 });
  assert.deepEqual(phases.map(p => p.work), [true, false, true, false, true, false]);
  assert.deepEqual(phases.filter(p => !p.work).map(p => p.minutes), [10, 10, 30]);
  assert.equal(new Set(phases.filter(p => p.work).map(p => p.label)).size, 3);
});

test('an endless session never ends and keeps adding study time', () => {
  const phases = Sessions.endlessPhases({ work: 45, rest: 10, longRest: 30, every: 2 });
  let t = Timer.create({ kind: 'sinfin', phases, loop: true }, 0);
  let now = 0;
  for (let i = 0; i < phases.length * 3; i++) { now += phases[t.index].minutes * MIN; t = Timer.advance(t, now); }
  assert.equal(t.done, false);
  assert.equal(t.cycle, 4);
  assert.equal(Timer.workMs(t, now), 6 * 45 * MIN);
});

test('theoryItems keeps concept cards and drops exam questions and the cards made from them', () => {
  const state = {
    cards: [
      { id: '1', subjectId: 's', front: 'Mitocondria', back: 'Organelo que produce ATP' },
      { id: '2', subjectId: 's', front: '¿Qué produce ATP?', back: 'b) La mitocondria' },
      { id: '3', subjectId: 's', front: 'Elige: a) uno b) dos', back: 'uno' },
      { id: '4', subjectId: 's', front: '¿Cuál es el hueso más largo?', back: 'El fémur' },
    ],
    exams: [{ id: 'e', subjectId: 's', questions: [
      { n: 1, text: '¿Cuál es el hueso más largo?', options: [{ key: 'a', text: 'Fémur' }, { key: 'b', text: 'Tibia' }], answer: 'a' },
    ] }],
  };
  const theory = Pool.theoryItems(state, Pool.buildPool(state, 's'));
  assert.deepEqual(theory.map(i => i.prompt), ['Mitocondria']);
});

test('a card copied from an exam question plays with the clean option text, keeping its review history', () => {
  const state = {
    cards: [{ id: '1', subjectId: 's', front: '¿Q?', back: 'b) No. Porque no.', lapses: 2, lastReview: '2026-12-01' }],
    exams: [{ id: 'e', subjectId: 's', questions: [{ n: 1, text: '¿Q?', options: [{ key: 'a', text: 'Sí' }, { key: 'b', text: 'No' }], answer: 'b', explanation: 'Porque no.' }] }],
  };
  const [item] = Pool.buildPool(state, 's');
  assert.equal(item.answer, 'No');
  assert.equal(item.explanation, 'Porque no.');
  assert.equal(item.lapses, 2);
  assert.equal(item.lastReview, '2026-12-01');
});
