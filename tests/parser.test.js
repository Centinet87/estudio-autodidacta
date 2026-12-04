const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Parser = require('../js/parser.js');

const SAMPLE = `# Examen 3: Química básica

Curso: algo. Tiempo sugerido: 20 minutos. Aprobado: 2 de 3.

## Parte A. Selección múltiple

1. ¿Qué es el agua?
   a) H2O  b) CO2  c) NaCl  d) O2

2. ¿Cuál es un gas noble?
   a) Helio  b) Sodio  c) Hierro  d) Cloro

## Parte B. Respuesta corta

3. Explica qué es un enlace covalente.

---

## Pauta

1. **a**. Dos hidrógenos y un oxígeno.
2. **a**.
3. Electrones compartidos entre dos átomos.
`;

test('reads title, number, minutes and pass mark', () => {
  const exam = Parser.parseExam(SAMPLE);
  assert.equal(exam.number, 3);
  assert.equal(exam.title, 'Química básica');
  assert.equal(exam.minutes, 20);
  assert.deepEqual(exam.passMark, { need: 2, total: 3 });
});

test('reads multiple choice options and the correct key with its explanation', () => {
  const [q1] = Parser.parseExam(SAMPLE).questions;
  assert.equal(q1.text, '¿Qué es el agua?');
  assert.deepEqual(q1.options.map(o => o.key), ['a', 'b', 'c', 'd']);
  assert.equal(q1.options[0].text, 'H2O');
  assert.equal(q1.answer, 'a');
  assert.equal(q1.explanation, 'Dos hidrógenos y un oxígeno.');
});

test('short answer questions have no options and keep the model answer', () => {
  const q3 = Parser.parseExam(SAMPLE).questions[2];
  assert.equal(q3.options, null);
  assert.equal(q3.explanation, 'Electrones compartidos entre dos átomos.');
});

test('rejects text without questions', () => {
  assert.throws(() => Parser.parseExam('# Hola\n\nnada'), /preguntas/);
});

test('parseCardLines reads "question | answer" lines and counts the rest as skipped', () => {
  const result = Parser.parseCardLines('¿Capital de Chile? | Santiago\n\nsin separador\nH2O\tAgua\n | vacía');
  assert.deepEqual(result.cards, [{ front: '¿Capital de Chile?', back: 'Santiago' }, { front: 'H2O', back: 'Agua' }]);
  assert.equal(result.skipped, 2);
});

test('parses every exam of the study plan with a full answer key', () => {
  const dir = path.join(__dirname, '..', '..', 'examenes');
  if (!fs.existsSync(dir)) return;
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
    const exam = Parser.parseExam(fs.readFileSync(path.join(dir, file), 'utf8'));
    assert.ok(exam.questions.length >= 10, file);
    for (const q of exam.questions) {
      assert.ok(q.explanation || q.answer, `${file} #${q.n} sin pauta`);
      if (q.options) assert.match(q.answer, /^[a-d]$/, `${file} #${q.n}`);
    }
  }
});

test('indented "- Label: text" lines under a key answer become solution steps, not part of the explanation', () => {
  const md = '# Examen 1: X\n\n1. ¿Cuánto es 2+2?\n   a) 3  b) 4\n\n## Pauta\n\n1. **b**. Suma simple.\n   - Qué te piden: el resultado de sumar.\n   - Cómo se usa: $2 + 2 = 4$.\n';
  const [q] = Parser.parseExam(md).questions;
  assert.equal(q.explanation, 'Suma simple.');
  assert.deepEqual(q.steps, [{ label: 'Qué te piden', text: 'el resultado de sumar.' }, { label: 'Cómo se usa', text: '$2 + 2 = 4$.' }]);
});

test('a question with no step lines has no steps field', () => {
  const [q] = Parser.parseExam('# Examen 1: X\n\n1. ¿Qué?\n   a) x  b) y\n\n## Pauta\n\n1. **a**. Porque sí.\n').questions;
  assert.equal('steps' in q, false);
});

test('markdown bold in the pauta shows as plain text, without asterisks', () => {
  const md = '# Examen 1: X\n\n1. ¿Qué?\n   a) x  b) y\n2. ¿Cuánto queda?\n\n## Pauta\n\n1. **a**. Es **x**.\n2. Quedan **25 mg**.\n';
  const [choice, open] = Parser.parseExam(md).questions;
  assert.equal(choice.answer, 'a');
  assert.equal(choice.explanation, 'Es x.');
  assert.equal(open.explanation, 'Quedan 25 mg.');
});

test('markdown bold in questions, options and steps shows as plain text', () => {
  const md = '# Examen 1: X\n\n1. ¿Qué es **x**?\n   a) **x**  b) y\n\n## Pauta\n\n1. **a**. Sí.\n   - Mira: la **a** es.\n';
  const [q] = Parser.parseExam(md).questions;
  assert.equal(q.text, '¿Qué es x?');
  assert.equal(q.options[0].text, 'x');
  assert.equal(q.steps[0].text, 'la a es.');
});
