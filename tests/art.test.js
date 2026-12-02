const test = require('node:test');
const assert = require('node:assert/strict');
const Art = require('../js/art.js');

test('guessObject picks an object that fits the subject name', () => {
  const cases = {
    '01 · Genética': 'dna', '04 · Fisiología': 'heart', '09 · Fisiopatología': 'thermometer', '10 · Patología': 'microscope',
    '11 · Farmacología': 'pill', '13 · Medicina interna': 'clipboard', 'ELECTRICIDAD Y MAGNETISMO': 'magnet',
    'SIST Y ECUACIONES DIF LIN': 'graph', 'TAL DE INNOVA Y EMPRENDIM II': 'bulb', 'SÚMATE: GESTIÓN DGDE': 'people',
    'Historia de Chile': 'column', 'Literatura': 'quill', 'Inglés II': 'speech', 'Derecho Civil': 'scales', 'Microeconomía': 'coins',
    'Taller de Diseño': 'compass', 'Armonía y Música': 'music', 'Programación': 'code', 'Didáctica': 'chalkboard',
    'Fruticultura y cultivos': 'leaf', 'Anatomía veterinaria': 'paw', 'Acuicultura': 'fish', 'Procesos industriales': 'gear',
  };
  for (const [name, object] of Object.entries(cases)) assert.equal(Art.guessObject({ name }, 'general'), object, name);
});

test('guessObject falls back to the career kind, and a chosen object wins', () => {
  assert.equal(Art.guessObject({ name: 'Cosa rara' }, 'medicina'), 'heart');
  assert.equal(Art.guessObject({ name: 'Cosa rara' }, 'ciencias'), 'atom');
  assert.equal(Art.guessObject({ name: 'Cosa rara' }, 'general'), 'book');
  assert.equal(Art.guessObject({ name: 'Genética', icon: 'bulb' }, 'medicina'), 'bulb');
  assert.equal(Art.guessObject({ name: 'Genética', icon: 'nope' }, 'medicina'), 'dna');
});

test('every career kind has a set of objects that exist', () => {
  for (const kind of ['medicina', 'ciencias', 'tecnologia', 'humanidades', 'sociales', 'derecho', 'educacion', 'negocios', 'artes', 'agro', 'general']) {
    assert.ok(Art.KIND_OBJECTS[kind].length >= 4);
    for (const key of Art.KIND_OBJECTS[kind]) assert.ok(Art.OBJECTS[key], key);
  }
});
