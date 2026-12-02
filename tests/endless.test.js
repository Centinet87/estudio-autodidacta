const test = require('node:test');
const assert = require('node:assert/strict');
const Pool = require('../js/pool.js');

const POOL = [
  { id: 'a', prompt: '¿Qué órgano produce insulina?', answer: 'Páncreas', explanation: 'Lo hacen las células beta. Están en los islotes de Langerhans.' },
  { id: 'b', prompt: '¿Qué órgano filtra la sangre?', answer: 'Riñón', explanation: '' },
  { id: 'c', prompt: '¿Qué órgano bombea la sangre?', answer: 'Corazón', explanation: '' },
];

test('solution steps read the question, rule out each wrong option, give the answer and explain it', () => {
  const steps = Pool.solutionSteps(POOL[0], ['Riñón', 'Páncreas', 'Corazón', 'Bazo'], POOL);
  assert.deepEqual(steps.map(s => s.title), ['Lee la pregunta', 'Descarta', 'Descarta', 'Descarta', 'La respuesta', 'Por qué']);
  assert.deepEqual(steps.slice(1, 4).map(s => s.text), ['Riñón', 'Corazón', 'Bazo']);
  assert.match(steps[1].note, /filtra la sangre/);
  assert.equal(steps[3].note, 'No corresponde a lo que se pregunta.');
  assert.equal(steps[4].text, 'Páncreas');
  assert.deepEqual(steps[5].lines, ['Lo hacen las células beta.', 'Están en los islotes de Langerhans.']);
});

test('without an explanation there is no «Por qué» step', () => {
  const steps = Pool.solutionSteps(POOL[1], ['Riñón', 'Corazón'], POOL);
  assert.equal(steps.at(-1).title, 'La respuesta');
});

test('the time per question shrinks with each hit and never goes under the floor', () => {
  assert.equal(Pool.endlessSeconds(0), 15);
  assert.equal(Pool.endlessSeconds(4), 13);
  assert.equal(Pool.endlessSeconds(1000), 5);
});

test('answerParts keeps the first sentence as the lead and the rest as details', () => {
  assert.deepEqual(Pool.answerParts('c) Mitocondria. La fosforilación ocurre en la membrana interna. Da casi todo el ATP.'),
    { lead: 'c) Mitocondria.', details: ['La fosforilación ocurre en la membrana interna.', 'Da casi todo el ATP.'] });
});

test('answerParts turns each line into its own detail and handles a single short answer', () => {
  assert.deepEqual(Pool.answerParts('insulina · beta\nCélulas del páncreas'), { lead: 'insulina · beta', details: ['Células del páncreas'] });
  assert.deepEqual(Pool.answerParts('Páncreas'), { lead: 'Páncreas', details: [] });
  assert.deepEqual(Pool.answerParts(''), { lead: '', details: [] });
});
