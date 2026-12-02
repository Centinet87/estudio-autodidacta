// DOM helpers. Text always goes through textContent/text nodes, never innerHTML, so user data cannot inject markup.
(function (root) {
  /**
   * h('button', {class: 'btn', onclick: fn}, 'Texto', child)
   * props: class, style (object, CSSOM so it works under the CSP), on* listeners, value/checked as properties.
   */
  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;
      if (key === 'class') el.className = value;
      else if (key === 'style') for (const [k, v] of Object.entries(value)) el.style.setProperty(k, v);
      else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
      else if (key === 'value' || key === 'checked') el[key] = value;
      else el.setAttribute(key, value === true ? '' : String(value));
    }
    for (const child of children.flat(Infinity)) {
      if (child == null || child === false) continue;
      el.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return el;
  }

  const TOAST_MAX = 2;
  function toast(message, kind = 'info') {
    const box = document.getElementById('toasts');
    const item = h('div', { class: `toast toast-${kind}`, role: kind === 'error' ? 'alert' : 'status', onclick: () => item.remove() }, message);
    box.append(item);
    // More than two at once covered half a phone screen; the newest ones are what matter.
    while (box.children.length > TOAST_MAX) box.firstElementChild.remove();
    setTimeout(() => item.classList.add('toast-out'), 3800);
    setTimeout(() => item.remove(), 4300);
  }

  /** Accessible modal confirm. @returns {Promise<boolean>} */
  function confirmBox(message, okLabel = 'Aceptar', danger = false) {
    return new Promise(resolve => {
      const dialog = h('dialog', { class: 'dialog' },
        h('p', null, message),
        h('div', { class: 'row end' },
          h('button', { class: 'btn ghost', value: 'no', onclick: () => dialog.close('no') }, 'Cancelar'),
          h('button', { class: `btn ${danger ? 'danger' : 'primary'}`, onclick: () => dialog.close('yes') }, okLabel)));
      dialog.addEventListener('close', () => { resolve(dialog.returnValue === 'yes'); dialog.remove(); });
      document.body.append(dialog);
      dialog.showModal();
    });
  }

  let audio = null;
  /** Short beep with WebAudio; silently does nothing if the browser blocks audio. */
  function beep(times = 2) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      for (let i = 0; i < times; i++) {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        const start = audio.currentTime + i * 0.28;
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
        osc.connect(gain).connect(audio.destination);
        osc.start(start);
        osc.stop(start + 0.25);
      }
    } catch (err) {
      // shortcut: no sound if WebAudio is unavailable; the visual alert still shows.
    }
  }

  function download(filename, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = h('a', { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** @returns {Promise<string>} */
  function readFile(file, maxBytes = 15 * 1024 * 1024) {
    return new Promise((resolve, reject) => {
      if (file.size > maxBytes) { reject(new Error('El archivo es demasiado grande.')); return; }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('No pude leer el archivo.'));
      reader.readAsText(file, 'utf-8');
    });
  }

  function subjectChip(subject) {
    if (!subject) return h('span', { class: 'chip' }, 'General');
    return h('span', { class: 'chip', style: { '--c': subject.color } }, subject.name);
  }

  function subjectSelect(subjects, selected, onchange, allLabel = 'Todas las materias') {
    return h('select', { class: 'input', 'aria-label': 'Materia', onchange: e => onchange(e.target.value || null) },
      allLabel ? h('option', { value: '' }, allLabel) : null,
      subjects.map(s => h('option', { value: s.id, selected: s.id === selected }, s.name)));
  }

  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function dayName(iso) { const [y, m, d] = iso.split('-').map(Number); return DAY_NAMES[new Date(y, m - 1, d).getDay()]; }
  function shortDate(iso) { const [, m, d] = iso.split('-'); return `${d}/${m}`; }

  // Stroke icons on a 24px grid, drawn for this app. Each entry is a list of SVG path "d" strings.
  const ICONS = {
    hoy: ['M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z', 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'],
    materias: ['M4 5.5A1.5 1.5 0 0 1 5.5 4H9v16H5.5A1.5 1.5 0 0 1 4 18.5z', 'M9 4h4.5v16H9z', 'M15 5.2l3.4-.9 3.3 13.3-3.4.9z'],
    repasar: ['M5 8h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z', 'M7 4h12a2 2 0 0 1 2 2v10'],
    examenes: ['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M9 9.5l1.8 1.8L14.5 7.5M9 15.5h6'],
    crono: ['M12 5.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15z', 'M12 9.5V13l2.5 2M10 2.5h4M18.5 5.5l1.5 1.5'],
    semana: ['M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M3 10h18M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2'],
    juegos: ['M7 7h10a4 4 0 0 1 4 4v3a4 4 0 0 1-7 2.6l-.6-.6h-2.8l-.6.6A4 4 0 0 1 3 14v-3a4 4 0 0 1 4-4z', 'M7 10v3M5.5 11.5h3M15.5 11h.01M17.5 13h.01'],
    ajustes: ['M4 7h9M17 7h3M4 17h3M11 17h9', 'M15 5a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM9 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4z'],
    flame: ['M12 3c.8 3.6 5 5.4 5 10.2A5 5 0 0 1 7 13.5c0-2.4 1.3-3.9 2.4-4.9.2 1.6.9 2.7 2 3 .5-3.2-.8-5.6.6-8.6z'],
    arrow: ['M5 12h14M13 6l6 6-6 6'],
  };
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /** @param {keyof ICONS} name @param {number} [size] */
  function icon(name, size = 20) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    const attrs = { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, String(v));
    for (const d of ICONS[name] || []) {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      svg.append(path);
    }
    return svg;
  }

  /**
   * An answer in its own box, apart from the question: a label, the main idea in bold and the rest as points.
   * @param {string} text @param {{label?:string, kind?:'right'|'wrong'|'neutral'}} [opts]
   */
  function answerCard(text, { label = 'Respuesta', kind = 'right' } = {}) {
    const { lead, details } = Pool.answerParts(text);
    return h('section', { class: `answer-card answer-${kind}` },
      h('p', { class: 'answer-label' }, label),
      h('p', { class: 'answer-lead' }, lead),
      details.length ? h('ul', { class: 'answer-points' }, details.map(d => h('li', null, d))) : null);
  }

  /** append() that flattens arrays and skips null/false, like h() does for children. */
  function put(parent, ...children) { parent.append(...children.flat(Infinity).filter(c => c != null && c !== false)); }

  const api = { h, put, icon, answerCard, toast, confirmBox, beep, download, readFile, subjectChip, subjectSelect, plural, dayName, shortDate };
  root.Ui = api;
})(window);
