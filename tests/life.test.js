const test = require('node:test');
const assert = require('node:assert/strict');
const Life = require('../js/life.js');
const Store = require('../js/store.js');

const DAY = '2026-11-30';

test('clean keeps valid days and clamps or drops bad fields', () => {
  const out = Life.clean({
    [DAY]: { sleep: 7.5, mood: 4, stress: 9, exercise: 30, note: 'x'.repeat(500), extra: 1 },
    'no-es-fecha': { sleep: 8 },
    '2026-11-29': 'texto',
    '2026-11-28': {},
  });
  assert.deepEqual(Object.keys(out), [DAY]);
  assert.equal(out[DAY].sleep, 7.5);
  assert.equal(out[DAY].mood, 4);
  assert.equal(out[DAY].stress, undefined);
  assert.equal(out[DAY].note.length, Life.NOTE_MAX);
  assert.equal(out[DAY].extra, undefined);
});

test('advice suggests a light day after short sleep or high stress', () => {
  assert.equal(Life.advice({ [DAY]: { sleep: 5 } }, DAY).kind, 'light');
  assert.equal(Life.advice({ [DAY]: { sleep: 8, stress: 4 } }, DAY).kind, 'light');
  assert.equal(Life.advice({ [DAY]: { sleep: 8, stress: 2 } }, DAY), null);
  assert.equal(Life.advice({}, DAY), null);
});

test('advice warns about sleep debt after three short nights in a row', () => {
  const life = { '2026-11-28': { sleep: 5 }, '2026-11-29': { sleep: 5.5 }, [DAY]: { sleep: 4 } };
  assert.equal(Life.advice(life, DAY).kind, 'debt');
});

test('sleepInsight compares study minutes after good and short nights', () => {
  const days = ['2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29', DAY];
  const life = Object.fromEntries(days.map((d, i) => [d, { sleep: i < 4 ? 8 : 5 }]));
  const activity = Object.fromEntries(days.map((d, i) => [d, { minutes: i < 4 ? 60 : 20 }]));
  assert.deepEqual(Life.sleepInsight(life, activity), { good: 60, short: 20, days: 7 });
});

test('sleepInsight waits for 7 check-ins and for both kinds of night', () => {
  assert.equal(Life.sleepInsight({ [DAY]: { sleep: 8 } }, {}), null);
  const allGood = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`2026-11-2${i}`, { sleep: 8 }]));
  assert.equal(Life.sleepInsight(allGood, {}), null);
});

test('life entries survive save and load, and clearLife empties them', () => {
  const state = Store.setLife(Store.emptyState(), DAY, { sleep: 6, mood: 3 });
  const { state: loaded } = Store.load({ getItem: () => JSON.stringify(state) });
  assert.deepEqual(loaded.life[DAY], { sleep: 6, mood: 3 });
  assert.deepEqual(Store.clearLife(loaded).life, {});
});

test('advice flags several high-stress days in a row before the one-day tip', () => {
  const life = { '2026-11-28': { stress: 4 }, '2026-11-29': { stress: 5 }, [DAY]: { stress: 4, sleep: 8 } };
  assert.equal(Life.advice(life, DAY).kind, 'stress');
  assert.equal(Life.advice({ ...life, '2026-11-29': { stress: 2 } }, DAY).kind, 'light');
});

test('weekSummary averages sleep and mood and adds up exercise over the given days', () => {
  const days = ['2026-11-28', '2026-11-29', DAY];
  const life = { '2026-11-28': { sleep: 6, mood: 3, exercise: 30 }, [DAY]: { sleep: 7.5, mood: 4, exercise: 45 }, '2026-11-01': { sleep: 2 } };
  assert.deepEqual(Life.weekSummary(life, days), { sleep: 6.8, mood: 3.5, exercise: 75, checkins: 2 });
  assert.equal(Life.weekSummary({}, days), null);
});

test('isLate is true from 23:00 to 04:59', () => {
  const at = hour => new Date(2026, 10, 30, hour, 30);
  assert.equal(Life.isLate(at(23)), true);
  assert.equal(Life.isLate(at(2)), true);
  assert.equal(Life.isLate(at(5)), false);
  assert.equal(Life.isLate(at(22)), false);
});
