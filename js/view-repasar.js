// "Repasar": spaced repetition review. Write the answer first (retrieval), then reveal and grade. Keys: Enter, 1-4.
(function () {
  const { h, plural } = Ui;
  const GRADES = [
    [Srs.GRADE.AGAIN, 'Otra vez', 'again'], [Srs.GRADE.HARD, 'Difícil', 'hard'],
    [Srs.GRADE.GOOD, 'Bien', 'good'], [Srs.GRADE.EASY, 'Fácil', 'easy'],
  ];

  function queueFor(subjectId) {
    const state = App.scope(subjectId);
    const today = App.today();
    const cards = state.cards.filter(c => !subjectId || c.subjectId === subjectId);
    const act = state.activity[today] || { newCards: 0 };
    return Srs.dueQueue(cards, today, state.settings.newPerDay, act.newCards);
  }

  /** The session's rotating deck brought up to date: answered cards wait at the back, cards no longer due leave. */
  function syncedDeck(subjectId, deck) {
    return Srs.syncDeck(deck, queueFor(subjectId).map(c => c.id));
  }

  const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

  const intervalLabel =days => (days <= 0 ? 'hoy' : days === 1 ? '1 día' : days < 30 ? `${days} días` : `${Math.round(days / 30)} mes${days >= 60 ? 'es' : ''}`);

  /** Puts back the state from before the last grade and shows that card again: a mis-tap is not final. */
  function undoButton(box, subjectId, session) {
    if (!session.last) return null;
    const undo = () => {
      const { card, day, wasNew } = session.last;
      App.commit(Store.undoReview(App.state, card, day, wasNew), { render: false });
      show(box, subjectId, { reviewed: session.reviewed - 1, last: null, deck: [card.id, ...session.deck.filter(id => id !== card.id)] });
    };
    return h('button', { class: 'link small undo', type: 'button', onclick: undo }, '↶ Deshacer la última');
  }

  function done(box, subjectId, session) {
    const reviewed = session.reviewed;
    const today = App.today();
    const upcoming = App.scope(subjectId).cards.filter(c => (!subjectId || c.subjectId === subjectId) && !c.paused && c.due && c.due > today).map(c => c.due).sort()[0];
    box.replaceChildren(h('div', { class: 'empty' },
      h('p', { class: 'empty-mark', 'aria-hidden': 'true' }, '✓'),
      h('h2', null, reviewed ? `Listo: ${plural(reviewed, 'repaso', 'repasos')}.` : 'Nada pendiente por ahora.'),
      h('p', { class: 'muted' }, upcoming ? `Las próximas tarjetas vuelven el ${Ui.dayName(upcoming)} ${Ui.shortDate(upcoming)}.` : 'Agrega tarjetas en tu materia o conviértelas desde un examen.'),
      h('div', { class: 'row center wrap' }, h('a', { href: `#juegos${subjectId ? `/${subjectId}` : ''}`, class: 'btn ghost' }, 'Practicar con un juego'), h('a', { href: '#hoy', class: 'btn primary' }, 'Volver a Hoy')),
      undoButton(box, subjectId, session)));
  }

  /** Takes the card out of the queue for good (until resumed from its subject) and goes on with the next one. */
  function pause(box, subjectId, card, session) {
    App.commit(Store.togglePause(App.state, card.id), { render: false });
    Ui.toast('Tarjeta pausada. La reanudas desde su materia.');
    show(box, subjectId, session);
  }

  function show(box, subjectId, previous) {
    const session = { ...previous, deck: syncedDeck(subjectId, previous.deck) };
    const card = App.state.cards.find(c => c.id === session.deck[0]);
    if (!card) { App.onKey = null; done(box, subjectId, session); return; }
    const today = App.today();
    const subject = App.subject(card.subjectId);
    let revealed = false;
    const attempt = h('textarea', { class: 'input', rows: 2, placeholder: 'Escribe tu respuesta antes de mirar (Enter para mostrar)', 'aria-label': 'Tu respuesta' });
    const answerBox = h('div', { class: 'answer-stack', hidden: true });
    const actions = h('div', { class: 'grades' }, h('button', { class: 'btn primary wide', onclick: () => reveal() }, 'Mostrar respuesta'));

    const grade = g => {
      const wasNew = Srs.isNew(card);
      let state = Store.replaceIn(App.state, 'cards', { ...card, ...Srs.review(card, g, today) });
      state = Store.logActivity(state, today, { reviews: 1, newCards: wasNew ? 1 : 0 });
      App.commit(state, { render: false });
      window.scrollTo(0, 0);
      show(box, subjectId, { reviewed: session.reviewed + 1, last: { card, day: today, wasNew }, deck: Srs.requeue(session.deck, card.id) });
    };

    function reveal() {
      if (revealed) return;
      revealed = true;
      const mine = attempt.value.trim();
      answerBox.hidden = false;
      Ui.put(answerBox, Ui.answerCard(Srs.face(card).back), mine ? h('section', { class: 'mine-card' }, h('p', { class: 'answer-label' }, 'Tú escribiste'), h('p', null, mine)) : null);
      actions.replaceChildren(...GRADES.map(([g, label, cls], i) => h('button', { class: `btn grade grade-${cls}`, onclick: () => grade(g) },
        h('span', { class: 'kbd' }, i + 1), label, h('small', null, intervalLabel(Srs.review(card, g, today).interval)))));
      actions.querySelector('.grade-good').focus({ preventScroll: true });
    }

    App.onKey = e => {
      if (!revealed && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); reveal(); return; }
      if (revealed && /^[1-4]$/.test(e.key)) grade(Number(e.key) - 1);
    };

    box.replaceChildren(
      h('div', { class: 'row between wrap' }, h('p', { class: 'muted small' }, `${plural(session.deck.length, 'tarjeta pendiente', 'tarjetas pendientes')} · ${plural(session.reviewed, 'repasada', 'repasadas')} en esta sesión`),
        undoButton(box, subjectId, session)),
      h('article', { class: 'flash reel', style: { '--c': subject ? subject.color : 'var(--ink)' }, onclick: e => { if (!e.target.closest('textarea, button, a')) reveal(); } },
        h('div', { class: 'row between' }, Ui.subjectChip(subject), Srs.isNew(card) ? h('span', { class: 'tag tag-new' }, 'Nueva') : h('span', { class: 'muted small' }, `fallada ${plural(card.lapses, 'vez', 'veces')}`)),
        h('p', { class: 'front' }, Srs.face(card).front), attempt,
        h('p', { class: 'reel-hint muted small center', 'aria-hidden': 'true' }, 'Toca la tarjeta para ver la respuesta')),
      answerBox,
      actions,
      h('button', { class: 'link small pause-link', type: 'button', onclick: () => pause(box, subjectId, card, session) }, 'Pausar esta tarjeta'),
      h('p', { class: 'muted small center' }, 'Califica con honestidad: «Otra vez» si no te acordabas. La tarjeta cuenta como aprendida tras 3 aciertos en días distintos.'));
    // On a phone the keyboard would cover the card; there you tap the box to write.
    if (!isTouch()) attempt.focus();
  }

  App.views.repasar = (main, [subjectId]) => {
    const id = App.subject(subjectId) ? subjectId : null;
    const box = h('div', { class: 'review' });
    Ui.put(main, 
      h('header', { class: 'page-head row between wrap' }, h('h1', null, 'Repasar'),
        Ui.subjectSelect(App.scope().subjects, id, v => App.go(v ? `repasar/${v}` : 'repasar'))),
      box);
    show(box, id, { reviewed: 0, last: null, deck: [] });
  };
})();
