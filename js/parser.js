// Reads exams written in the study plan's markdown format. Pure function, shared by the app and the tests.
(function (root) {
  const QUESTION_RE = /^(\d+)\.\s+(.+)$/;
  const OPTIONS_RE = /^\s+a\)\s/;
  const OPTION_SPLIT_RE = /\s*\b([a-e])\)\s+/;
  const KEY_RE = /^\*\*([a-e])\*\*\.?\s*(.*)$/;
  const STEP_RE = /^\s+-\s+([^:]{1,40}):\s+(.+)$/;
  const BOLD_RE = /\*\*(.+?)\*\*/g;
  // The app shows plain text, so markdown bold would show its asterisks.
  const plain = s => s.replace(BOLD_RE, '$1');

  /**
   * @param {string} markdown
   * @returns {{number:number|null,title:string,minutes:number|null,passMark:{need:number,total:number}|null,questions:object[]}}
   */
  function parseExam(markdown) {
    const lines = String(markdown).replace(/\r/g, '').split('\n');
    const heading = (lines.find(l => l.startsWith('# ')) || '# Examen').slice(2).trim();
    const headMatch = heading.match(/^Examen\s+(\d+)\s*:\s*(.+)$/i);
    const meta = lines.find(l => /Aprobado:|Tiempo sugerido:/i.test(l)) || '';
    const pass = meta.match(/Aprobado:\s*(\d+)\s*de\s*(\d+)/i);
    const minutes = meta.match(/Tiempo sugerido:\s*(\d+)/i);

    const keyStart = lines.findIndex(l => /^##\s+Pauta/i.test(l));
    const body = keyStart === -1 ? lines : lines.slice(0, keyStart);
    const key = keyStart === -1 ? [] : lines.slice(keyStart + 1);

    const questions = readQuestions(body);
    if (questions.length === 0) throw new Error('No encontré preguntas numeradas (1., 2., ...) en el texto.');
    const answers = readAnswers(key);
    for (const q of questions) {
      const { text: a = '', steps = [] } = answers.get(q.n) || {};
      const m = a.match(KEY_RE);
      if (q.options && m) { q.answer = m[1]; q.explanation = plain(m[2].trim()); } else { q.explanation = plain(a); }
      if (steps.length) q.steps = steps;
    }
    return {
      number: headMatch ? Number(headMatch[1]) : null,
      title: headMatch ? headMatch[2].trim() : heading,
      minutes: minutes ? Number(minutes[1]) : null,
      passMark: pass ? { need: Number(pass[1]), total: Number(pass[2]) } : null,
      questions,
    };
  }

  function readQuestions(lines) {
    const questions = [];
    let current = null;
    for (const line of lines) {
      const q = line.match(QUESTION_RE);
      if (q) { current = { n: Number(q[1]), text: plain(q[2].trim()), options: null, answer: null, explanation: '' }; questions.push(current); continue; }
      if (current && OPTIONS_RE.test(line)) {
        const parts = line.trim().split(OPTION_SPLIT_RE).filter(Boolean);
        const options = [];
        for (let i = 0; i + 1 < parts.length; i += 2) options.push({ key: parts[i], text: plain(parts[i + 1].trim()) });
        current.options = options;
      }
    }
    return questions;
  }

  /** Key answers by question number; indented "- Label: text" lines under one are its solution steps. */
  function readAnswers(lines) {
    const answers = new Map();
    let last = null;
    for (const line of lines) {
      const m = line.match(QUESTION_RE);
      const step = line.match(STEP_RE);
      if (m) { last = { text: m[2].trim(), steps: [] }; answers.set(Number(m[1]), last); }
      else if (last && step) last.steps.push({ label: step[1].trim(), text: plain(step[2].trim()) });
      else if (last && line.trim() && !line.startsWith('#')) last.text = `${last.text} ${line.trim()}`;
    }
    return answers;
  }

  /**
   * Bulk card input: one card per line, question and answer split by "|" or a tab (spreadsheet paste).
   * @param {string} text @returns {{cards:{front:string,back:string}[], skipped:number}}
   */
  function parseCardLines(text) {
    const cards = [];
    let skipped = 0;
    for (const line of String(text).replace(/\r/g, '').split('\n')) {
      if (!line.trim()) continue;
      const cut = line.search(/[|\t]/);
      const front = cut === -1 ? '' : line.slice(0, cut).trim();
      const back = cut === -1 ? '' : line.slice(cut + 1).trim();
      // A sentence with {{words}} is a cloze card: it needs no answer column.
      if (cut === -1 && /\{\{.+?\}\}/.test(line)) { cards.push({ front: line.trim(), back: '' }); continue; }
      if (front && back) cards.push({ front, back }); else skipped++;
    }
    return { cards, skipped };
  }

  const api = { parseExam, parseCardLines };
  root.Parser = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
