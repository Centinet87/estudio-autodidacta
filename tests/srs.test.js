const test = require('node:test');
const assert = require('node:assert/strict');
const Srs = require('../js/srs.js');

const TODAY = '2026-12-01';

test('addDays crosses month and year boundaries', () => {
  assert.equal(Srs.addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(Srs.addDays('2026-03-01', -1), '2026-02-28');
});

test('a new card is due today and not learned', () => {
  const card = Srs.newCardState();
  assert.equal(card.reps, 0);
  assert.equal(Srs.isLearned(card), false);
});

test('"again" keeps the card due today and counts a lapse', () => {
  const card = Srs.review({ ...Srs.newCardState(), reps: 3, interval: 10, due: TODAY }, Srs.GRADE.AGAIN, TODAY);
  assert.equal(card.due, TODAY);
  assert.equal(card.reps, 0);
  assert.equal(card.lapses, 1);
});

test('"good" grows the interval: 1 day, then 3, then interval times ease', () => {
  let card = Srs.newCardState();
  card = Srs.review(card, Srs.GRADE.GOOD, TODAY);
  assert.equal(card.interval, 1);
  card = Srs.review(card, Srs.GRADE.GOOD, card.due);
  assert.equal(card.interval, 3);
  card = Srs.review(card, Srs.GRADE.GOOD, card.due);
  assert.equal(card.interval, Math.round(3 * 2.5));
});

test('ease never drops below the minimum', () => {
  let card = Srs.newCardState();
  for (let i = 0; i < 20; i++) card = Srs.review(card, Srs.GRADE.HARD, TODAY);
  assert.equal(card.ease, Srs.MIN_EASE);
});

test('review does not mutate the card it receives', () => {
  const card = Srs.newCardState();
  const copy = JSON.stringify(card);
  Srs.review(card, Srs.GRADE.EASY, TODAY);
  assert.equal(JSON.stringify(card), copy);
});

test('learned only after 3 good recalls on different days', () => {
  let card = Srs.newCardState();
  card = Srs.review(card, Srs.GRADE.GOOD, '2026-12-01');
  card = Srs.review(card, Srs.GRADE.GOOD, '2026-12-01');
  card = Srs.review(card, Srs.GRADE.GOOD, '2026-12-02');
  assert.equal(Srs.isLearned(card), false);
  card = Srs.review(card, Srs.GRADE.GOOD, '2026-12-05');
  assert.equal(Srs.isLearned(card), true);
});

test('a lapse resets the learned progress', () => {
  let card = Srs.newCardState();
  for (const day of ['2026-12-01', '2026-12-02', '2026-12-05']) card = Srs.review(card, Srs.GRADE.GOOD, day);
  card = Srs.review(card, Srs.GRADE.AGAIN, '2026-12-10');
  assert.equal(Srs.isLearned(card), false);
});

test('dueQueue returns due reviews plus new cards up to the daily limit', () => {
  const cards = [
    { id: 'r1', ...Srs.newCardState(), reps: 2, due: '2026-11-30' },
    { id: 'r2', ...Srs.newCardState(), reps: 2, due: '2026-12-09' },
    { id: 'n1', ...Srs.newCardState() },
    { id: 'n2', ...Srs.newCardState() },
    { id: 'n3', ...Srs.newCardState() },
  ];
  const queue = Srs.dueQueue(cards, TODAY, 2, 0);
  assert.deepEqual(queue.map(c => c.id), ['r1', 'n1', 'n2']);
});

test('dueQueue gives no new cards once the daily limit is used', () => {
  const cards = [{ id: 'n1', ...Srs.newCardState() }];
  assert.equal(Srs.dueQueue(cards, TODAY, 10, 10).length, 0);
});

test('retakeDates schedules one week and one month after a date', () => {
  assert.deepEqual(Srs.retakeDates('2026-12-01'), ['2026-12-08', '2026-12-31']);
});
