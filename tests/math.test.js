const test = require('node:test');
const assert = require('node:assert/strict');
const MathText = require('../js/math.js');

test('splitMath separates inline and display formulas from text', () => {
  assert.deepEqual(MathText.splitMath('La fuerza es $F = qE$ y además $$U = qV$$.'), [
    { text: 'La fuerza es ' }, { tex: 'F = qE', display: false }, { text: ' y además ' }, { tex: 'U = qV', display: true }, { text: '.' },
  ]);
});

test('splitMath accepts \\( \\) and \\[ \\] delimiters', () => {
  assert.deepEqual(MathText.splitMath('Vale \\(x^2\\) o \\[y\\]'), [{ text: 'Vale ' }, { tex: 'x^2', display: false }, { text: ' o ' }, { tex: 'y', display: true }]);
});

test('splitMath leaves prices and lone dollar signs as text', () => {
  assert.deepEqual(MathText.splitMath('Cuesta $5 y $10 en total'), [{ text: 'Cuesta $5 y $10 en total' }]);
  assert.deepEqual(MathText.splitMath('Sin fórmulas'), [{ text: 'Sin fórmulas' }]);
});

test('hasMath tells if a text needs typesetting', () => {
  assert.equal(MathText.hasMath('Es $x$'), true);
  assert.equal(MathText.hasMath('Cuesta $5 y $10'), false);
});

test('clipMath shortens text without cutting a formula in half', () => {
  assert.equal(MathText.clipMath('abc $x+y$ def', 7), 'abc …');
  assert.equal(MathText.clipMath('corto', 20), 'corto');
});
