// LaTeX in any text of the app: $…$ or \(…\) inline, $$…$$ or \[…\] on its own line, drawn with KaTeX (vendor/katex).
// A MutationObserver typesets whatever the views add, so no view has to remember to call it.
(function (root) {
  // $…$ needs no space right inside the dollars, so "$5 y $10" stays plain text.
  const MATH = /\$\$([^$]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g;
  const SKIP = 'textarea, input, script, style, code, .katex, [contenteditable]';

  /** @returns {({text:string}|{tex:string, display:boolean})[]} */
  function splitMath(text) {
    const parts = [];
    let last = 0;
    for (const m of text.matchAll(MATH)) {
      if (m.index > last) parts.push({ text: text.slice(last, m.index) });
      const display = m[1] !== undefined || m[2] !== undefined;
      parts.push({ tex: (m[1] ?? m[2] ?? m[3] ?? m[4]).trim(), display });
      last = m.index + m[0].length;
    }
    if (last < text.length || !parts.length) parts.push({ text: text.slice(last) });
    return parts;
  }

  const hasMath = text => splitMath(text).some(p => p.tex !== undefined);

  /** Cuts text to max characters, backing off to before a formula that would be cut in half. */
  function clipMath(text, max) {
    if (text.length <= max) return text;
    let end = max - 1;
    for (const m of text.matchAll(MATH)) {
      if (m.index < end && m.index + m[0].length > end) { end = m.index; break; }
    }
    return `${text.slice(0, end)}…`;
  }

  function render(part) {
    const el = document.createElement('span');
    try {
      root.katex.render(part.tex, el, { displayMode: part.display, throwOnError: false, output: 'htmlAndMathml' });
    } catch (err) {
      el.textContent = part.tex; // a broken formula shows as written instead of breaking the page
    }
    return el;
  }

  function typesetNode(node) {
    if (!node.nodeValue || !hasMath(node.nodeValue) || (node.parentElement && node.parentElement.closest(SKIP))) return;
    // One wrapper, so a flex parent still sees a single item that wraps like the plain text did.
    const run = document.createElement('span');
    run.className = 'math-run';
    run.append(...splitMath(node.nodeValue).map(p => (p.tex === undefined ? document.createTextNode(p.text) : render(p))));
    node.replaceWith(run);
  }

  /** Typesets every text node under el (or el itself if it is text). */
  function typeset(el) {
    if (!root.katex) return;
    if (el.nodeType === 3) { typesetNode(el); return; }
    if (el.nodeType !== 1 || el.closest(SKIP)) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(typesetNode);
  }

  function watch(target) {
    typeset(target);
    new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(typeset))).observe(target, { childList: true, subtree: true });
  }

  const api = { splitMath, hasMath, clipMath, typeset, watch };
  root.MathText = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
