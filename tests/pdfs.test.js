const test = require('node:test');
const assert = require('node:assert/strict');
const Pdfs = require('../js/pdfs.js');

const PDF_HEAD = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"

test('checkPdf accepts a real PDF and rejects other files, empty files and huge files', () => {
  assert.equal(Pdfs.checkPdf('Guía.pdf', 1000, PDF_HEAD), null);
  assert.match(Pdfs.checkPdf('foto.pdf', 1000, [0x89, 0x50, 0x4e, 0x47, 0x0d]), /no es un PDF/);
  assert.match(Pdfs.checkPdf('vacío.pdf', 0, []), /vacío/);
  assert.match(Pdfs.checkPdf('enorme.pdf', Pdfs.MAX_BYTES + 1, PDF_HEAD), /grande/);
});

test('cleanName keeps a readable name without paths or control characters', () => {
  assert.equal(Pdfs.cleanName('  Apuntes\u0000 clase 1.pdf '), 'Apuntes clase 1.pdf');
  assert.equal(Pdfs.cleanName('C:\\Users\\x\\Guía.pdf'), 'Guía.pdf');
  assert.equal(Pdfs.cleanName(''), 'documento.pdf');
  assert.equal(Pdfs.cleanName('a'.repeat(300) + '.pdf').length, 200);
});
