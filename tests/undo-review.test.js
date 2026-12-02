const test = require('node:test');
const assert = require('node:assert/strict');
const Store = require('../js/store.js');
const Srs = require('../js/srs.js');

test('undoReview puts the card back and takes the review off the day, keeping other changes', () => {
  const [base] = Store.addSubject(Store.emptyState(), 'Anatomía');
  const withCard = Store.addCards(base, base.subjects[0].id, [{ front: 'a', back: 'b' }]);
  const card = withCard.cards[0];
  const day = '2026-12-01';
  let graded = Store.replaceIn(withCard, 'cards', { ...card, ...Srs.review(card, Srs.GRADE.GOOD, day) });
  graded = Store.logActivity(graded, day, { reviews: 1, newCards: 1 });
  graded = Store.logActivity(graded, day, { minutes: 25 });

  const undone = Store.undoReview(graded, card, day, true);

  assert.deepEqual(undone.cards[0], card);
  assert.equal(undone.activity[day].reviews, 0);
  assert.equal(undone.activity[day].newCards, 0);
  assert.equal(undone.activity[day].minutes, 25);
});
