// "Hoy": one clear next step, streak, weekly goal and today's numbers; then today's list and plan. First-run welcome.
(function () {
  const { h, plural } = Ui;

  function heroArt() {
    const card = (q, on) => h('div', { class: 'hero-card' }, h('span', { class: 'tag tag-new' }, 'Tarjeta'), h('strong', null, q),
      h('div', { class: 'row' }, ['Otra vez', 'Difícil', 'Bien', 'Fácil'].map((g, i) => h('span', { class: `fake ${on && i === 2 ? 'on' : ''}` }, g))));
    return h('div', { class: 'hero-art', 'aria-hidden': 'true' },
      card('¿Qué es la memoria de trabajo?'), card('¿En qué año cayó Constantinopla?'), card('¿Qué hace la insulina en el hígado?', true));
  }

  function welcome(main) {
    let name = '';
    const create = e => {
      e.preventDefault();
      if (!name.trim()) return;
      const [state] = Store.addSubject(App.state, name);
      App.commit(state, { render: false });
      App.go('materias');
    };
    Ui.put(main, h('section', { class: 'hero' },
      h('div', { class: 'hero-copy' },
        h('h1', null, 'Aprende cualquier cosa ', h('em', null, 'recordando'), ', no releyendo.'),
        h('p', { class: 'lede' }, 'Tarjetas con repaso espaciado, exámenes que vuelven a la semana y al mes, sesiones guiadas con cronómetro y minijuegos. Todo queda en este navegador.'),
        h('form', { class: 'row wrap', onsubmit: create },
          h('label', { class: 'sr-only', for: 'first-subject' }, 'Nombre de la materia'),
          h('input', { id: 'first-subject', class: 'input grow', placeholder: 'Tu primera materia: Historia, Python, Japonés…', maxlength: 200, oninput: e => { name = e.target.value; } }),
          h('button', { class: 'btn primary', type: 'submit' }, 'Crear materia')),
        window.SEMILLA ? h('p', { class: 'muted small' }, '¿Solo quieres mirar? ',
          h('button', { class: 'link', onclick: () => App.loadSeed() }, `Carga el ejemplo de ${window.SEMILLA.name}`), ' (15 materias con su examen).') : null),
      heroArt()));
  }

  /** The single most useful thing to do now. */
  function nextStep(state, today, due, retakes) {
    if (due.length) return { label: 'Repaso pendiente', title: `Repasa ${plural(due.length, 'tarjeta', 'tarjetas')}`, text: 'Primero lo que toca hoy: escribe cada respuesta antes de mirarla.', href: '#repasar', cta: 'Empezar repaso' };
    if (retakes.length) return { label: 'Examen para repetir', title: retakes[0].title, text: 'Ya lo aprobaste antes. Repetirlo ahora es lo que fija el contenido.', href: `#examen/${retakes[0].id}`, cta: 'Rendir examen' };
    if (new Date().getDay() === 0) return { label: 'Domingo', title: 'Sesión de la semana', text: 'Quiz mixto, un ejercicio de aplicación y el plan de los próximos días. 60 minutos.', href: '#crono/domingo', cta: 'Empezar sesión' };
    if (!state.cards.length && !state.exams.some(e => e.attempts.length)) return { label: 'Para partir', title: 'Rinde tu primer examen o crea tarjetas', text: 'La app necesita material para repasar. Equivocarte en un examen también te hace aprender.', href: state.exams.length ? '#examenes' : '#materias', cta: state.exams.length ? 'Ver exámenes' : 'Ir a materias' };
    return { label: 'Al día con los repasos', title: 'Sesión guiada de 50 min', text: 'Tarjetas, calentamiento sin mirar, tema nuevo y un cierre escribiendo lo que aprendiste.', href: '#crono/guiada', cta: 'Empezar sesión' };
  }

  function bento(state, today, due, retakes) {
    const minutes = Store.weekMinutes(state.activity, today);
    const goal = state.settings.weeklyGoal || 1;
    const streak = Store.streak(state.activity, today);
    const act = state.activity[today] || { minutes: 0, reviews: 0 };
    const step = nextStep(state, today, due, retakes);
    return h('section', { class: 'bento' },
      h('article', { class: 'tile tile-next' },
        h('span', { class: 'tile-label' }, step.label),
        h('div', { class: 'stack' }, h('h2', null, step.title), h('p', null, step.text)),
        h('a', { class: 'btn', href: step.href }, step.cta, Ui.icon('arrow', 18))),
      h('article', { class: 'tile tile-streak' },
        h('span', { class: 'tile-label' }, Ui.icon('flame', 16), 'Racha'),
        h('p', { class: 'tile-n' }, streak, h('small', null, streak === 1 ? ' día' : ' días'))),
      h('article', { class: 'tile tile-week' },
        h('div', { class: 'goal-ring', style: { '--p': String(Math.min(1, minutes / goal)) }, role: 'img', 'aria-label': `${minutes} de ${goal} minutos esta semana` }, h('span', null, `${Math.round(Math.min(1, minutes / goal) * 100)}%`)),
        h('div', { class: 'stack tight' }, h('span', { class: 'tile-label' }, 'Meta semanal'), h('p', { class: 'tile-n' }, minutes, h('small', null, ` / ${goal} min`)))),
      h('article', { class: 'tile tile-today' },
        h('span', { class: 'tile-label' }, 'Hoy'),
        h('div', { class: 'mini-stats' },
          h('div', null, h('span', { class: 'tile-n' }, act.minutes), h('span', { class: 'muted small' }, 'minutos')),
          h('div', null, h('span', { class: 'tile-n' }, act.reviews), h('span', { class: 'muted small' }, 'repasos')))));
  }

  const DUE_FMT = new Intl.DateTimeFormat('es-CL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  function canvasItems() {
    if (!App.canvas) return [];
    const now = Date.now();
    return Canvas.upcomingTasks(App.canvas.tasks, now).map(t => {
      const subject = App.state.subjects.find(s => s.canvasId === t.courseId);
      const late = t.due && Date.parse(t.due) < now;
      return h('li', null, h('a', { href: t.url, class: 'todo-link canvas-task', target: '_blank', rel: 'noopener noreferrer' },
        Ui.icon('examenes', 18),
        h('span', { class: 'stack tight' }, h('span', null, t.title),
          h('span', { class: `small ${late ? 'danger-text' : 'muted'}` }, subject ? `${subject.name} · ` : '', t.due ? `${late ? 'Venció' : 'Vence'} ${DUE_FMT.format(new Date(t.due))}` : 'Sin fecha'))));
    });
  }

  function todoList(due, retakes) {
    const isSunday = new Date().getDay() === 0;
    const items = [...canvasItems(), ...App.newMaterialItems()];
    if (due.length) items.push(h('li', null, h('a', { href: '#repasar', class: 'todo-link' }, h('span', { class: 'badge' }, due.length), 'Tarjetas para repasar')));
    for (const exam of retakes) items.push(h('li', null, h('a', { href: `#examen/${exam.id}`, class: 'todo-link' }, h('span', { class: 'tag tag-due' }, 'Repetir'), exam.title)));
    items.push(h('li', null, h('a', { href: isSunday ? '#crono/domingo' : '#crono/guiada', class: 'todo-link' },
      Ui.icon('crono', 18), isSunday ? 'Sesión de domingo · 60 min' : 'Sesión guiada · 50 min')));
    items.push(h('li', null, h('a', { href: '#juegos', class: 'todo-link' }, Ui.icon('juegos', 18), 'Un juego rápido para practicar')));
    return h('aside', { class: 'dash-side' }, h('h2', null, 'Por hacer'), h('ul', { class: 'todo' }, items));
  }

  function planToday(state, today) {
    const tasks = state.plan[today] || [];
    const toggle = task => {
      const next = tasks.map(t => (t.id === task.id ? { ...t, done: !t.done } : t));
      App.commit({ ...App.state, plan: { ...App.state.plan, [today]: next } });
    };
    return h('section', { class: 'panel' },
      h('div', { class: 'row between' }, h('h2', null, 'Tu plan'), h('a', { href: '#semana', class: 'link small' }, 'Planificar la semana')),
      tasks.length
        ? h('ul', { class: 'checks' }, tasks.map(t => h('li', null, h('label', { class: t.done ? 'done' : '' },
          h('input', { type: 'checkbox', checked: t.done, onchange: () => toggle(t) }), t.text, t.subjectId ? Ui.subjectChip(App.subject(t.subjectId)) : null))))
        : h('p', { class: 'muted', style: { 'margin-top': '12px' } }, 'Nada planificado para hoy. El domingo es buen momento para repartir la semana.'));
  }

  App.views.hoy = main => {
    if (!App.state.subjects.length) { welcome(main); return; }
    const state = App.scope();
    const today = App.today();
    const act = state.activity[today] || { newCards: 0 };
    const due = Srs.dueQueue(state.cards, today, state.settings.newPerDay, act.newCards);
    const retakes = state.exams.filter(e => e.retakes.some(r => !r.done && r.due <= today));
    Ui.put(main,
      h('header', { class: 'page-head' }, h('p', { class: 'eyebrow' }, `${Ui.dayName(today)} ${Ui.shortDate(today)}`), h('h1', null, 'Hoy')),
      App.backupIsOld() ? h('div', { class: 'notice', id: 'backup-notice' }, 'Tus datos viven solo en este navegador y no tienes una copia reciente.', h('a', { href: '#ajustes', class: 'link' }, 'Exportar copia')) : null,
      App.lifeLate(),
      App.lifeAdvice(today),
      h('div', { class: 'dash' },
        h('div', { class: 'dash-main' }, bento(state, today, due, retakes), App.lifeCheckin(today), planToday(state, today)),
        todoList(due, retakes)));
  };
})();
