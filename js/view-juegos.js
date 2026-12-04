// "Juegos": five minigames over the question pool (cards + exam questions). Every game is retrieval practice.
(function () {
  const { h, plural } = Ui;
  const SPRINT_SECONDS = 60;
  const PAIRS = 6;
  const LIVES = 6;
  const TILE_CHARS = 90;
  const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('');

  const GAMES = {
    parejas: { title: 'Parejas', blurb: 'Da vuelta dos fichas y une cada concepto con su explicación. Solo teoría, sin preguntas de alternativas. Menos jugadas es mejor.', min: 3, lowerIsBetter: true, theoryOnly: true, play: pairs },
    contrarreloj: { title: 'Contrarreloj', blurb: `${SPRINT_SECONDS} segundos para responder todas las que puedas, con alternativas.`, min: 4, play: sprint },
    infinito: { title: 'Contrarreloj infinito', blurb: 'Sin final: cada pregunta tiene su tiempo, y se acorta mientras aciertas. Al fallar te muestro cómo resolverla paso a paso.', min: 4, play: endless },
    vf: { title: 'Verdadero o falso', blurb: '¿Esa respuesta corresponde a esa pregunta? Sigue hasta que falles.', min: 2, play: trueFalse },
    ahorcado: { title: 'Ahorcado', blurb: 'Adivina la respuesta letra por letra. Sirve para respuestas cortas.', min: 1, usesHangman: true, play: hangman },
  };

  /** The questions a game can use. */
  function poolFor(game, subjectId) {
    const scoped = App.scope(subjectId);
    const pool = Pool.buildPool(scoped, subjectId);
    if (game.usesHangman) return Pool.hangmanItems(pool);
    return game.theoryOnly ? Pool.theoryItems(scoped, pool) : pool;
  }

  const clip = s => MathText.clipMath(s, TILE_CHARS);
  const CHOICES = 4;
  /** Wrong options from the same subject when it has enough, so they are not given away by their topic. */
  const optionsFor = (item, pool) => {
    const peers = pool.filter(p => p.subjectId === item.subjectId);
    return Pool.choices(item, peers.length >= CHOICES ? peers : pool, CHOICES);
  };
  const best = key => App.state.scores[key];

  /** Saves the score if it beats the record. @returns {boolean} true if it is a new record */
  function record(key, score) {
    const old = best(key);
    const isBetter = old === undefined || (GAMES[key].lowerIsBetter ? score < old : score > old);
    if (isBetter) App.commit({ ...App.state, scores: { ...App.state.scores, [key]: score } }, { render: false });
    return isBetter;
  }

  function endScreen(box, key, text, isRecord, again) {
    if (!box.isConnected) return; // the user left the game before this delayed call ran
    App.onKey = null;
    box.replaceChildren(h('div', { class: 'empty' },
      h('p', { class: 'empty-mark', 'aria-hidden': 'true' }, isRecord ? '★' : '✓'),
      h('h2', null, text), isRecord ? h('p', { class: 'record' }, '¡Nuevo récord!') : h('p', { class: 'muted' }, `Récord: ${best(key)}`),
      h('div', { class: 'row center' }, h('button', { class: 'btn primary', onclick: again }, 'Otra vez'), h('a', { href: location.hash.split('/').slice(0, 2).join('/'), class: 'btn ghost' }, 'Elegir otro juego'))));
  }

  function pairs(box, pool, again) {
    const items = Pool.shuffle(pool).slice(0, PAIRS);
    const tiles = Pool.shuffle(items.flatMap(i => [{ id: i.id, text: i.prompt, side: 'q' }, { id: i.id, text: i.answer, side: 'a' }]));
    let open = [];
    let moves = 0;
    let matched = 0;
    const counter = h('p', { class: 'muted small' }, '0 jugadas');
    const grid = h('div', { class: 'tiles' });
    const buttons = tiles.map(tile => h('button', { class: `tile-card side-${tile.side}`, 'aria-label': 'Ficha tapada', onclick: () => flip(tile, buttons[tiles.indexOf(tile)]) }, h('span', null, '?')));
    function flip(tile, btn) {
      if (open.length === 2 || btn.classList.contains('up')) return;
      btn.classList.add('up');
      btn.replaceChildren(h('span', null, clip(tile.text)));
      btn.setAttribute('aria-label', tile.text);
      open.push([tile, btn]);
      if (open.length < 2) return;
      moves++;
      counter.textContent = plural(moves, 'jugada', 'jugadas');
      const [[a, ab], [b, bb]] = open;
      if (a.id === b.id) {
        // Each pair gets its own color and number so you can tell which two tiles go together.
        for (const x of [ab, bb]) { x.classList.add('match', `pair-${matched % PAIRS}`); x.dataset.pair = String(matched + 1); }
        open = [];
        if (++matched === items.length) setTimeout(() => endScreen(box, 'parejas', `Terminaste en ${plural(moves, 'jugada', 'jugadas')}`, record('parejas', moves), again), 500);
        return;
      }
      setTimeout(() => {
        for (const x of [ab, bb]) { x.classList.remove('up'); x.replaceChildren(h('span', null, '?')); x.setAttribute('aria-label', 'Ficha tapada'); }
        open = [];
      }, 1100);
    }
    grid.append(...buttons);
    box.replaceChildren(counter, grid);
  }

  function sprint(box, pool, again) {
    const end = Date.now() + SPRINT_SECONDS * 1000;
    let score = 0;
    let queue = Pool.shuffle(pool);
    const clock = h('strong', { class: 'mono' }, String(SPRINT_SECONDS));
    const scoreEl = h('strong', null, '0');
    const stage = h('div', { class: 'stack' });
    const timer = setInterval(() => {
      if (!clock.isConnected) { clearInterval(timer); return; }
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      clock.textContent = String(left);
      if (left === 0) { clearInterval(timer); endScreen(box, 'contrarreloj', `${plural(score, 'acierto', 'aciertos')} en ${SPRINT_SECONDS} s`, record('contrarreloj', score), again); }
    }, 200);
    const ask = () => {
      if (!queue.length) queue = Pool.shuffle(pool);
      const item = queue.pop();
      const options = optionsFor(item, pool);
      const pick = (choice, btn) => {
        const ok = Pool.normalize(choice) === Pool.normalize(item.answer);
        if (ok) { score++; scoreEl.textContent = String(score); }
        btn.classList.add(ok ? 'right' : 'wrong');
        stage.querySelectorAll('button').forEach(b => { b.disabled = true; if (Pool.normalize(b.dataset.v) === Pool.normalize(item.answer)) b.classList.add('right'); });
        setTimeout(() => { if (clock.isConnected && Date.now() < end) ask(); }, ok ? 350 : 1200);
      };
      const btns = options.map((o, i) => h('button', { class: 'choice', 'data-v': o, onclick: e => pick(o, e.currentTarget) }, h('span', { class: 'kbd' }, i + 1), clip(o)));
      App.onKey = e => { const i = Number(e.key) - 1; if (btns[i] && !btns[i].disabled) btns[i].click(); };
      stage.replaceChildren(h('article', { class: 'flash' }, h('p', { class: 'front' }, item.prompt)), h('div', { class: 'choices' }, btns));
    };
    box.replaceChildren(h('div', { class: 'row between' }, h('span', null, 'Tiempo ', clock), h('span', null, 'Aciertos ', scoreEl)), stage);
    ask();
  }

  const TICK_MS = 100;

  /** Endless time attack: one question after another until a miss or a timeout, then the worked solution. */
  function endless(box, pool, again) {
    let hits = 0;
    let queue = [];
    const scoreEl = h('strong', null, '0');
    const bar = h('span', { class: 'time-bar', 'aria-hidden': 'true' });
    const stage = h('div', { class: 'stack' });
    const ask = () => {
      if (!box.isConnected) return;
      if (!queue.length) queue = Pool.shuffle(pool);
      const item = queue.pop();
      const options = optionsFor(item, pool);
      const total = Pool.endlessSeconds(hits) * 1000;
      const end = Date.now() + total;
      let isOver = false;
      const finish = chosen => {
        if (isOver) return;
        isOver = true;
        clearInterval(timer);
        const ok = chosen !== null && Pool.normalize(chosen) === Pool.normalize(item.answer);
        stage.querySelectorAll('button').forEach(b => { b.disabled = true; if (Pool.normalize(b.dataset.v) === Pool.normalize(item.answer)) b.classList.add('right'); else if (b.dataset.v === chosen) b.classList.add('wrong'); });
        if (ok) { hits++; scoreEl.textContent = String(hits); setTimeout(ask, 350); return; }
        App.onKey = null;
        setTimeout(() => solution(box, { item, options, chosen, hits, pool }, again), 900);
      };
      const timer = setInterval(() => {
        if (!box.isConnected) { clearInterval(timer); return; }
        const left = end - Date.now();
        bar.style.setProperty('--p', String(Math.max(0, left / total)));
        bar.classList.toggle('low', left < 3000);
        if (left <= 0) finish(null);
      }, TICK_MS);
      bar.style.setProperty('--p', '1');
      const btns = options.map((o, i) => h('button', { class: 'choice', 'data-v': o, onclick: () => finish(o) }, h('span', { class: 'kbd' }, i + 1), clip(o)));
      App.onKey = e => { const i = Number(e.key) - 1; if (btns[i] && !btns[i].disabled) btns[i].click(); };
      stage.replaceChildren(h('article', { class: 'flash' }, h('p', { class: 'front' }, item.prompt)), h('div', { class: 'choices' }, btns));
    };
    box.replaceChildren(h('div', { class: 'row between' }, h('span', null, 'Aciertos seguidos ', scoreEl), h('span', { class: 'muted small' }, `récord ${best('infinito') ?? '–'}`)), bar, stage);
    ask();
  }

  /** One step of the worked solution: options and the answer get their own answer box, the rest is plain text. */
  function stepItem(step, chosen) {
    if (step.kind === 'discard') return h('li', { class: 'solve-step' }, Ui.answerCard(step.text, { label: step.text === chosen ? 'La que elegiste: descártala' : 'Descarta esta', kind: 'wrong' }), h('p', { class: 'muted' }, step.note));
    if (step.kind === 'answer') return h('li', { class: 'solve-step' }, Ui.answerCard(step.text, { label: 'La respuesta' }));
    return h('li', { class: 'solve-step' }, h('strong', null, step.title), step.text ? h('p', null, step.text) : null,
      step.lines ? h('ul', { class: 'answer-points' }, step.lines.map(l => h('li', null, l))) : null);
  }

  /** After a miss: the steps to the answer one at a time (button or Enter), then the score. */
  function solution(box, { item, options, chosen, hits, pool }, again) {
    if (!box.isConnected) return;
    const isRecord = record('infinito', hits);
    const steps = Pool.solutionSteps(item, options, pool);
    const list = h('ol', { class: 'solve-steps' });
    const next = h('button', { class: 'btn primary', type: 'button' }, 'Siguiente paso');
    const actions = h('div', { class: 'row center wrap', hidden: true },
      h('button', { class: 'btn primary', onclick: again }, 'Otra vez'), h('a', { href: location.hash.split('/').slice(0, 2).join('/'), class: 'btn ghost' }, 'Elegir otro juego'));
    const controls = h('div', { class: 'row center wrap' }, next);
    const reveal = () => {
      const step = steps[list.children.length];
      if (!step) return;
      list.append(stepItem(step, chosen));
      if (list.children.length < steps.length) return;
      controls.remove();
      actions.hidden = false;
      App.onKey = e => { if (e.key === 'Enter') again(); };
    };
    next.addEventListener('click', reveal);
    App.onKey = e => { if (e.key === 'Enter') { e.preventDefault(); reveal(); } };
    box.replaceChildren(h('div', { class: 'stack' },
      h('h2', null, `${chosen === null ? 'Se acabó el tiempo' : 'Fallaste'} · ${plural(hits, 'acierto seguido', 'aciertos seguidos')}`),
      isRecord ? h('p', { class: 'record' }, '¡Nuevo récord!') : h('p', { class: 'muted' }, `Récord: ${best('infinito')}`),
      h('h3', null, 'Cómo se resuelve'), list, controls, actions));
    controls.append(h('button', { class: 'link small', type: 'button', onclick: () => steps.forEach(() => reveal()) }, 'Ver todos los pasos'));
    reveal();
  }

  function trueFalse(box, pool, again) {
    let streak = 0;
    const ask = () => {
      const item = pool[Math.floor(Math.random() * pool.length)];
      const others = pool.filter(p => Pool.normalize(p.answer) !== Pool.normalize(item.answer));
      const isTrue = !others.length || Math.random() < 0.5;
      const shown = isTrue ? item.answer : others[Math.floor(Math.random() * others.length)].answer;
      const answer = said => {
        if (said === isTrue) { streak++; ask(); return; }
        box.replaceChildren(h('article', { class: 'flash' }, h('p', { class: 'front' }, item.prompt)), Ui.answerCard(item.answer, { label: `Era ${isTrue ? 'verdadero' : 'falso'}. La respuesta correcta` }));
        setTimeout(() => endScreen(box, 'vf', `Racha de ${streak}`, record('vf', streak), again), 1800);
      };
      App.onKey = e => { if (/^[v1]$/i.test(e.key)) answer(true); if (/^[f2]$/i.test(e.key)) answer(false); };
      box.replaceChildren(h('p', { class: 'muted small' }, `Racha: ${streak}`),
        h('article', { class: 'flash' }, h('p', { class: 'front' }, item.prompt)), Ui.answerCard(shown, { label: '¿Esta es su respuesta?', kind: 'neutral' }),
        h('div', { class: 'choices two' },
          h('button', { class: 'choice', onclick: () => answer(true) }, h('span', { class: 'kbd' }, 'V'), 'Verdadero'),
          h('button', { class: 'choice', onclick: () => answer(false) }, h('span', { class: 'kbd' }, 'F'), 'Falso')));
    };
    ask();
  }

  function hangman(box, pool, again) {
    let solved = 0;
    const round = () => {
      if (!box.isConnected) return;
      const item = pool[Math.floor(Math.random() * pool.length)];
      const guessed = new Set();
      let lives = LIVES;
      const word = h('p', { class: 'hang-word mono', 'aria-live': 'polite' });
      const livesEl = h('p', { class: 'muted small' });
      const keys = h('div', { class: 'keyboard' });
      const paint = () => { word.textContent = Pool.maskAnswer(item.answer, guessed); livesEl.textContent = `${'●'.repeat(lives)}${'○'.repeat(LIVES - lives)} · ${plural(solved, 'resuelta', 'resueltas')}`; };
      const guess = letter => {
        if (guessed.has(letter) || lives === 0) return;
        guessed.add(letter);
        const hit = Pool.normalize(item.answer).includes(letter);
        if (!hit) lives--;
        const btn = keys.querySelector(`[data-l="${letter}"]`);
        if (btn) { btn.disabled = true; btn.classList.add(hit ? 'right' : 'wrong'); }
        paint();
        if (Pool.isSolved(item.answer, guessed)) { solved++; setTimeout(round, 700); }
        else if (lives === 0) { word.textContent = item.answer; setTimeout(() => endScreen(box, 'ahorcado', plural(solved, 'palabra resuelta', 'palabras resueltas'), record('ahorcado', solved), again), 1600); }
      };
      const needsDigits = /\d/.test(item.answer);
      keys.append(...LETTERS.filter(l => needsDigits || !/\d/.test(l)).map(l => h('button', { class: 'key', 'data-l': l, onclick: () => guess(l) }, l)));
      App.onKey = e => { const l = Pool.normalize(e.key); if (l.length === 1 && LETTERS.includes(l)) guess(l); };
      box.replaceChildren(h('article', { class: 'flash' }, h('p', { class: 'front' }, item.prompt), word, livesEl), keys);
      paint();
    };
    round();
  }

  function chooser(main, subjectId) {
    const pool = Pool.buildPool(App.scope(subjectId), subjectId);
    Ui.put(main,
      h('header', { class: 'page-head row between wrap' },
        h('div', null, h('h1', null, 'Juegos'), h('p', { class: 'lede' }, `Usan tus tarjetas y las preguntas de alternativas de tus exámenes: ${plural(pool.length, 'pregunta disponible', 'preguntas disponibles')}.`)),
        Ui.subjectSelect(App.scope().subjects, subjectId, v => App.go(v ? `juegos/${v}` : 'juegos'))),
      h('ul', { class: 'mode-grid' }, Object.entries(GAMES).map(([key, g]) => {
        const ok = poolFor(g, subjectId).length >= g.min;
        return h('li', { class: 'mode game' },
          h('div', { class: 'row between' }, h('h2', null, g.title), best(key) !== undefined ? h('span', { class: 'muted small' }, `récord ${best(key)}`) : null),
          h('p', { class: 'muted' }, g.blurb),
          ok ? h('a', { class: 'btn primary', href: `#juegos/${subjectId || 'todas'}/${key}` }, 'Jugar')
            : h('p', { class: 'small' }, `Necesita al menos ${plural(g.min, 'pregunta', 'preguntas')}${g.usesHangman ? ' con respuesta corta' : g.theoryOnly ? ' de teoría (tarjetas, no preguntas de examen)' : ''}.`));
      })));
  }

  App.views.juegos = (main, [rawSubject, game]) => {
    const subjectId = App.subject(rawSubject) ? rawSubject : null;
    const g = GAMES[game];
    if (!g) { chooser(main, subjectId); return; }
    const pool = poolFor(g, subjectId);
    const box = h('div', { class: 'review game-box' });
    Ui.put(main, h('header', { class: 'page-head' }, h('a', { href: `#juegos/${subjectId || ''}`, class: 'link small back-link' }, '← Juegos'), h('h1', null, g.title)), box);
    if (pool.length < g.min) { Ui.put(box, h('p', { class: 'muted' }, 'No hay suficientes preguntas para este juego.')); return; }
    const again = () => g.play(box, pool, again);
    again();
  };
})();
