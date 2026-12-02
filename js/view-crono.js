// "Cronómetro": guided 4-step session, Sunday session, Pomodoro, endless session, stopwatch with laps and a plain countdown.
(function () {
  const { h, toast, plural } = Ui;
  let chosenSubject = null;
  let customMinutes = 15;
  const FATIGUE_MS = 4 * 60 * 60000;

  const MODES = {
    guiada: {
      title: 'Sesión guiada', blurb: 'La rutina diaria: tarjetas, calentamiento sin mirar, tema nuevo y cierre.',
      phases: (s, kind) => Sessions.guidedPhases(s.session, kind),
    },
    domingo: {
      title: 'Sesión de domingo', blurb: 'Una vez por semana: quiz que mezcla materias, un ejercicio de aplicación y el plan de la semana.',
      phases: s => [
        { label: 'Quiz mixto', minutes: s.sunday.quiz, work: true, hint: 'Responde el quiz de la semana: mezcla lo que más fallaste con preguntas de tus exámenes.', link: ['#semana/quiz', 'Abrir el quiz'] },
        { label: 'Aplicación', minutes: s.sunday.apply, work: true, notes: true, hint: 'Resuelve un caso, problema o ejercicio que junte temas de la semana. Escribe tu razonamiento paso a paso.' },
        { label: 'Planificar', minutes: s.sunday.plan, work: true, hint: 'Reparte la semana: qué tema nuevo va cada día y qué exámenes toca repetir.', link: ['#semana', 'Abrir el planificador'] },
      ],
    },
    pomodoro: {
      title: 'Pomodoro', blurb: 'Bloques de trabajo con pausas cortas y una larga cada cierto número de bloques.', loop: true,
      phases: s => {
        const p = s.pomodoro;
        return Array.from({ length: p.every }, (_, i) => [
          { label: `Trabajo ${i + 1}`, minutes: p.work, work: true, hint: 'Una sola tarea. Si te distraes, anota la distracción y vuelve.' },
          i === p.every - 1 ? { label: 'Pausa larga', minutes: p.longRest, work: false, hint: 'Levántate, toma agua, mira lejos.' } : { label: 'Pausa', minutes: p.rest, work: false, hint: 'Lejos de la pantalla.' },
        ]).flat();
      },
    },
    sinfin: {
      title: 'Sesión sin fin', blurb: 'Estudia hasta que decidas parar: rota tarjetas, tema nuevo, recuerdo y práctica, con descansos cortos y uno largo cada ronda.', loop: true,
      phases: (s, kind) => Sessions.endlessPhases(s.endless, kind),
    },
    libre: { title: 'Cronómetro', blurb: 'Cuenta hacia arriba, con vueltas. Para estudiar sin un plan fijo.', phases: () => [{ label: 'Cronómetro', minutes: null, work: true }] },
    temporizador: { title: 'Temporizador', blurb: 'Una cuenta regresiva de los minutos que elijas.', phases: () => [{ label: 'Temporizador', minutes: customMinutes, work: true }] },
  };

  function startMode(key) {
    const mode = MODES[key];
    App.setTimer(Timer.create({ kind: key, phases: mode.phases(App.state.settings, App.kindFor(chosenSubject)), subjectId: chosenSubject, loop: !!mode.loop }, Date.now()));
    App.go('crono');
  }

  function chooser(main, preset, presetSubject) {
    if (App.subject(presetSubject)) chosenSubject = presetSubject;
    const minutesOf = key => {
      const phases = MODES[key].phases(App.state.settings);
      return key === 'libre' || key === 'sinfin' ? '∞' : `${phases.reduce((n, p) => n + p.minutes, 0)} min`;
    };
    const recent = [...App.state.notes].reverse().slice(0, 4);
    Ui.put(main, 
      h('header', { class: 'page-head' }, h('h1', null, 'Cronómetro'), h('p', { class: 'lede' }, 'El tiempo que estudies con el cronómetro se suma a tu semana y a la materia elegida.')),
      h('div', { class: 'row wrap panel' }, h('label', { for: 'crono-subject' }, 'Materia'),
        Ui.subjectSelect(App.scope().subjects, chosenSubject, v => { chosenSubject = v; }, 'Sin materia')),
      h('ul', { class: 'mode-grid' }, Object.entries(MODES).map(([key, mode]) => h('li', { class: `mode ${key === preset ? 'preset' : ''}` },
        h('div', { class: 'row between' }, h('h2', null, mode.title), h('span', { class: 'mono muted' }, minutesOf(key))),
        h('p', { class: 'muted' }, mode.blurb),
        key === 'temporizador' ? h('label', { class: 'row' }, 'Minutos', h('input', { class: 'input narrow', type: 'number', min: 1, max: 600, value: customMinutes, oninput: e => { customMinutes = Math.min(600, Math.max(1, Number(e.target.value) || 1)); } })) : null,
        h('button', { class: `btn ${key === preset ? 'primary' : 'ghost'}`, onclick: () => startMode(key) }, 'Empezar')))),
      recent.length ? h('section', { class: 'stack' }, h('h2', null, 'Tus últimas notas'),
        h('ul', { class: 'notes' }, recent.map(n => h('li', null, h('span', { class: 'muted small' }, `${Ui.shortDate(n.date)} · ${n.kind} `), Ui.subjectChip(App.subject(n.subjectId)), h('p', null, n.text))))) : null);
  }

  // Unsaved text lives here so pausing or a phase change (both re-render) does not erase it.
  let noteDraft = { text: '', kind: '', subjectId: null };
  let cardDraft = '';

  function saveNote(draft) {
    const note = { id: Store.uid(), date: App.today(), subjectId: draft.subjectId, kind: draft.kind, text: draft.text.trim() };
    App.commit({ ...App.state, notes: [...App.state.notes, note] }, { render: false });
    noteDraft = { text: '', kind: '', subjectId: null };
  }

  /** A note left unsaved when its phase ended or the timer stopped is saved instead of lost. */
  function flushNote(phase) {
    if (!noteDraft.text.trim() || (phase && phase.notes && phase.label === noteDraft.kind)) return;
    saveNote(noteDraft);
    toast('Guardé la nota que dejaste escrita.');
  }

  function notesBox(t, phase) {
    const save = () => {
      if (!noteDraft.text.trim()) return;
      saveNote(noteDraft);
      area.value = '';
      toast('Nota guardada.');
    };
    const area = h('textarea', { class: 'input', rows: 4, placeholder: 'Escribe aquí, sin mirar el material…', 'aria-label': 'Notas',
      oninput: e => { noteDraft = { text: e.target.value, kind: phase.label, subjectId: t.subjectId }; } });
    area.value = noteDraft.kind === phase.label ? noteDraft.text : '';
    return h('div', { class: 'stack' }, area, h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: save }, 'Guardar nota')));
  }

  function cardsBox(t) {
    const area = h('textarea', { class: 'input', rows: 3, placeholder: '¿Pregunta sobre lo que fallaste? | Respuesta', 'aria-label': 'Tarjetas nuevas', oninput: e => { cardDraft = e.target.value; } });
    area.value = cardDraft;
    const add = () => {
      if (!t.subjectId) { toast('Elige una materia antes de empezar para guardar tarjetas.', 'error'); return; }
      const { cards } = Parser.parseCardLines(cardDraft);
      if (!cards.length) { toast('Usa el formato «pregunta | respuesta».', 'error'); return; }
      App.commit(Store.addCards(App.state, t.subjectId, cards), { render: false });
      area.value = '';
      cardDraft = '';
      toast(`Agregué ${plural(cards.length, 'tarjeta', 'tarjetas')}.`);
    };
    return h('div', { class: 'stack' }, h('h3', null, 'Tarjetas de tus errores'), area, h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: add }, 'Agregar tarjetas')));
  }

  function running(main, t) {
    const phase = Timer.phase(t);
    const subject = App.subject(t.subjectId);
    const mode = MODES[t.kind] || MODES.libre;
    const now = Date.now();
    const refresh = next => { App.setTimer(next); App.render(); };
    const stop = () => { App.finishTimer(); App.render(); };
    const laps = t.laps.map((ms, i) => h('li', null, `Vuelta ${i + 1}`, h('span', { class: 'mono' }, Timer.format(ms))));

    Ui.put(main, 
      h('header', { class: 'page-head' }, h('p', { class: 'eyebrow' }, mode.title, t.loop ? ` · ciclo ${t.cycle}` : ''), h('h1', null, phase.label), subject ? Ui.subjectChip(subject) : null),
      h('div', { class: 'timer-layout' },
        h('section', { class: 'timer-face' },
          h('div', { class: `dial ${phase.work ? '' : 'rest'} ${Timer.isPaused(t) ? 'paused' : ''}`, 'data-timer-progress': '', style: { '--p': '0' } },
            h('span', { class: 'clock mono', 'data-timer-clock': '', 'aria-live': 'off' }, Timer.format(Timer.remainingMs(t, now) ?? Timer.elapsedMs(t, now)))),
          h('div', { class: 'row center wrap' },
            h('button', { class: 'btn primary', onclick: () => refresh(Timer.isPaused(t) ? Timer.resume(t, Date.now()) : Timer.pause(t, Date.now())) }, Timer.isPaused(t) ? 'Seguir' : 'Pausar'),
            phase.minutes == null ? h('button', { class: 'btn ghost', onclick: () => refresh(Timer.lap(t, Date.now())) }, 'Vuelta')
              : h('button', { class: 'btn ghost', onclick: () => { const next = Timer.advance(t, Date.now()); if (next.done) { App.setTimer(next); stop(); } else refresh(next); } }, t.phases.length > 1 || t.loop ? 'Saltar fase' : 'Terminar ya'),
            h('button', { class: 'btn ghost danger-text', onclick: stop }, 'Detener y registrar')),
          h('p', { class: 'muted small center' }, `Llevas ${Math.round(Timer.workMs(t, now) / 60000)} min de estudio en esta sesión.`),
          App.lifeLate(),
          t.loop && Timer.workMs(t, now) >= FATIGUE_MS ? h('p', { class: 'hint' }, 'Ya llevas más de 4 horas de estudio. Rindes menos y recuerdas peor cuando estás cansado: considera parar por hoy o hacer una pausa de comida.') : null),
        h('section', { class: 'stack' },
          t.phases.length > 1 ? h('ol', { class: 'steps' }, t.phases.map((p, i) => h('li', { class: i === t.index ? 'current' : i < t.index ? 'past' : '' }, h('span', null, p.label), h('span', { class: 'mono muted' }, `${p.minutes} min`)))) : null,
          phase.hint ? h('p', { class: 'hint' }, phase.hint) : null,
          !phase.work && App.state.settings.life !== false ? App.breathing() : null,
          phase.link ? h('a', { href: phase.link[0], class: 'btn ghost' }, `${phase.link[1]} →`) : null,
          phase.notes ? notesBox(t, phase) : null,
          phase.cards ? cardsBox(t) : null,
          laps.length ? h('ol', { class: 'laps' }, laps) : null)));
  }

  App.views.crono = (main, [preset, subjectId]) => {
    flushNote(App.timer && Timer.phase(App.timer));
    if (App.timer) running(main, App.timer); else chooser(main, preset, subjectId);
  };
})();
