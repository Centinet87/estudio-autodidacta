const test = require('node:test');
const assert = require('node:assert/strict');
const Srs = require('../js/srs.js');
const Parser = require('../js/parser.js');
const Store = require('../js/store.js');
const Pool = require('../js/pool.js');

const TODAY = '2026-12-02';

test('cloze card hides the braced words and shows them as the answer', () => {
  const card = { front: 'La {{insulina}} la produce el {{páncreas}}', back: 'Células beta' };
  assert.deepEqual(Srs.face(card), { front: 'La [ … ] la produce el [ … ]', back: 'insulina · páncreas\nCélulas beta' });
});

test('a card without braces keeps its front and back', () => {
  const card = { front: '¿Qué es?', back: 'Algo' };
  assert.deepEqual(Srs.face(card), { front: '¿Qué es?', back: 'Algo' });
});

test('a line with braces and no separator becomes a cloze card', () => {
  const { cards, skipped } = Parser.parseCardLines('El {{corazón}} tiene 4 cámaras\nsin nada');
  assert.deepEqual(cards, [{ front: 'El {{corazón}} tiene 4 cámaras', back: '' }]);
  assert.equal(skipped, 1);
});

test('paused cards stay out of the review queue', () => {
  const due = { ...Srs.newCardState(), id: 'a', reps: 2, due: TODAY, lastReview: '2026-11-30' };
  const cards = [due, { ...due, id: 'b', paused: true }, { ...Srs.newCardState(), id: 'c', paused: true }];
  assert.deepEqual(Srs.dueQueue(cards, TODAY, 10, 0).map(c => c.id), ['a']);
});

test('validate keeps the paused flag only when it is true', () => {
  const raw = { ...Store.emptyState(), subjects: [{ id: 's', name: 'Bio', color: '#123456' }],
    cards: [{ id: 'a', subjectId: 's', front: 'f', back: 'b', paused: true }, { id: 'b', subjectId: 's', front: 'g', back: 'c', paused: 'yes' }] };
  const cards = Store.validate(raw).cards;
  assert.equal(cards[0].paused, true);
  assert.equal('paused' in cards[1], false);
});

test('the pool asks cloze cards with blanks, not braces', () => {
  const state = { cards: [{ id: 'a', subjectId: 's', front: 'El {{riñón}} filtra', back: '' }], exams: [] };
  const [item] = Pool.buildPool(state, null);
  assert.equal(item.prompt, 'El [ … ] filtra');
  assert.equal(item.answer, 'riñón');
});

test('activity grid ends today, starts on a Monday and grades each day', () => {
  const activity = { [TODAY]: { minutes: 50, reviews: 0 }, '2026-12-01': { minutes: 5, reviews: 0 } };
  const grid = Store.activityGrid(activity, TODAY, 4);
  const last = grid[grid.length - 1];
  assert.equal(last.day, TODAY);
  assert.equal(new Date(`${grid[0].day}T12:00`).getDay(), 1);
  assert.ok(grid.length > 21 && grid.length <= 28);
  assert.equal(last.level, 4);
  assert.equal(grid[grid.length - 2].level, 1);
  assert.equal(grid[0].level, 0);
});

test('togglePause pauses a card and a second toggle brings it back without the flag', () => {
  const state = { ...Store.emptyState(), cards: [{ id: 'a', front: 'f', back: 'b' }] };
  const paused = Store.togglePause(state, 'a');
  assert.equal(paused.cards[0].paused, true);
  assert.equal(state.cards[0].paused, undefined);
  assert.deepEqual(Store.togglePause(paused, 'a').cards[0], { id: 'a', front: 'f', back: 'b' });
});

test('validate keeps well formed solution steps of a question and drops broken ones', () => {
  const raw = { ...Store.emptyState(), subjects: [{ id: 's', name: 'Bio', color: '#123456' }],
    exams: [{ id: 'e', subjectId: 's', title: 'T', questions: [{ n: 1, text: '¿?', options: null, answer: null, explanation: '',
      steps: [{ label: 'Datos', text: 'x' }, { label: 5, text: 'y' }, null] }] }] };
  assert.deepEqual(Store.validate(raw).exams[0].questions[0].steps, [{ label: 'Datos', text: 'x' }]);
});
