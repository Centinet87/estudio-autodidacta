const test = require('node:test');
const assert = require('node:assert/strict');
const Srs = require('../js/srs.js');

const DECK = ['a', 'b', 'c', 'd', 'e', 'f'];

test('the answered card leaves the front and lands among the last places', () => {
  for (const r of [0, 0.5, 0.99]) {
    const deck = Srs.requeue(DECK, 'a', () => r);
    assert.equal(deck.length, DECK.length);
    assert.notEqual(deck[0], 'a');
    assert.ok(deck.indexOf('a') >= DECK.length - Srs.REQUEUE_TAIL, `position ${deck.indexOf('a')}`);
    assert.deepEqual(deck.filter(id => id !== 'a'), ['b', 'c', 'd', 'e', 'f']);
  }
});

test('with two cards the answered one goes second, alone it stays', () => {
  assert.deepEqual(Srs.requeue(['a', 'b'], 'a', () => 0), ['b', 'a']);
  assert.deepEqual(Srs.requeue(['a'], 'a', () => 0), ['a']);
});

test('syncDeck drops cards no longer due and adds new due ones at the end, keeping the order', () => {
  assert.deepEqual(Srs.syncDeck(['c', 'a', 'b'], ['a', 'b', 'd']), ['a', 'b', 'd']);
  assert.deepEqual(Srs.syncDeck([], ['x', 'y']), ['x', 'y']);
});

test('rotate passes the first card to the back, and back again with -1', () => {
  const deck = ['a', 'b', 'c'];
  assert.deepEqual(Srs.rotate(deck, 1), ['b', 'c', 'a']);
  assert.deepEqual(Srs.rotate(Srs.rotate(deck, 1), -1), deck);
  assert.deepEqual(Srs.rotate(['a'], 1), ['a']);
  assert.deepEqual(Srs.rotate([], -1), []);
});
