// Career bar above every page (switches the active career) and each career's own page.
(function () {
  const { h, plural, confirmBox } = Ui;

  App.careerBar = () => {
    const { careers, activeCareerId } = App.state;
    if (!careers.length) return null;
    const pick = id => {
      // Tapping the career already chosen opens its page, like opening a story.
      const isOpening = id && id === activeCareerId;
      App.setCareer(id);
      if (isOpening || App.route().name === 'carrera') App.go(id ? `carrera/${id}` : 'materias'); else App.render();
    };
    // On phones the chips become story circles that show data-mark.
    const chip = (id, label, kind) => h('button', {
      class: `career-chip ${kind ? `kind-${kind}` : ''}`, type: 'button', 'aria-pressed': String(id === activeCareerId), onclick: () => pick(id),
      'data-mark': kind ? Areas.AREAS[kind].mark : '✦',
    }, h('span', { class: 'career-name' }, label));
    const active = App.activeCareer();
    return h('nav', { class: 'career-bar', 'aria-label': 'Carrera' },
      chip(null, 'Todas'),
      careers.map(c => chip(c.id, c.name, Store.careerKind(c, App.state))),
      active && App.route().name !== 'carrera' ? h('a', { class: 'link small career-page-link', href: `#carrera/${active.id}` }, 'Página de la carrera →') : null);
  };

  function careerStats(scoped, today) {
    // Same count as Hoy and the Repasar button: due cards plus today's new ones.
    const due = Srs.dueQueue(scoped.cards, today, scoped.settings.newPerDay, (scoped.activity[today] || { newCards: 0 }).newCards).length;
    const passed = scoped.exams.filter(e => e.attempts.some(a => a.passed)).length;
    const learned = scoped.cards.filter(Srs.isLearned).length;
    return [
      [scoped.subjects.length, 'materias'], [scoped.cards.length, 'tarjetas'], [due, 'para hoy'],
      [`${passed}/${scoped.exams.length}`, 'exámenes aprobados'], [`${scoped.cards.length ? Math.round((learned / scoped.cards.length) * 100) : 0} %`, 'aprendido'],
    ];
  }

  function hero(career, kind, scoped, today) {
    return h('header', { class: `career-hero kind-${kind}` },
      h('div', { class: 'hero-objects', 'aria-hidden': 'true' }, Art.KIND_OBJECTS[kind].map(key => Art.draw(key, { size: 58, stroke: 1.2 }))),
      h('p', { class: 'eyebrow' }, `Carrera · ${Areas.AREAS[kind].name}`),
      h('h1', null, career.name),
      h('ul', { class: 'career-stats' }, careerStats(scoped, today).map(([n, label]) => h('li', null, h('b', null, n), h('span', null, label)))),
      h('div', { class: 'row wrap' },
        h('a', { href: '#repasar', class: 'btn primary' }, 'Repasar'),
        h('a', { href: '#crono/sinfin', class: 'btn ghost' }, 'Sesión sin fin'),
        h('a', { href: '#crono/guiada', class: 'btn ghost' }, 'Sesión guiada'),
        h('a', { href: '#examenes', class: 'btn ghost' }, 'Exámenes'),
        h('a', { href: '#juegos', class: 'btn ghost' }, 'Juegos')));
  }

  function howToStudy(career, kind) {
    const blocks = Sessions.endlessPhases({ ...App.state.settings.endless, every: 3 }, kind).filter(p => p.work);
    const setKind = value => App.commit(Store.replaceIn(App.state, 'careers', { ...career, kind: value }));
    return h('section', { class: 'panel stack' },
      h('div', { class: 'row between wrap' }, h('h2', null, 'Cómo se estudia aquí'),
        h('label', { class: 'row small' }, 'Área',
          h('select', { class: 'input', onchange: e => setKind(e.target.value) },
            Store.CAREER_KINDS.map(k => h('option', { value: k, selected: k === kind }, Areas.AREAS[k].name))))),
      h('p', { class: 'muted' }, Areas.AREAS[kind].blurb),
      h('ol', { class: 'study-blocks' }, blocks.map(b => h('li', null, h('strong', null, b.label), h('span', { class: 'muted small' }, b.hint)))));
  }

  function careerPage(main, id) {
    const career = App.state.careers.find(c => c.id === id);
    if (!career) { Ui.put(main, h('p', null, 'Esa carrera no existe. ', h('a', { href: '#materias', class: 'link' }, 'Volver'))); return; }
    const today = App.today();
    const kind = Store.careerKind(career, App.state);
    const scoped = Store.scope(App.state, career.id);
    const semesters = App.state.semesters.filter(s => s.careerId === career.id);
    const { semesterBlock, editBox, addForm } = App.parts;
    const rename = name => App.commit(Store.replaceIn(App.state, 'careers', { ...career, name }));
    const remove = async () => {
      if (!await confirmBox(`¿Borrar la carrera «${career.name}» y sus semestres? Las materias no se borran: quedan en «Sin semestre».`, 'Borrar carrera', true)) return;
      App.commit(Store.removeCareer(App.state, career.id), { render: false });
      App.go('materias');
    };
    Ui.put(main,
      h('a', { href: '#materias', class: 'link small back-link' }, '← Materias'),
      hero(career, kind, scoped, today),
      howToStudy(career, kind),
      h('section', { class: 'career' },
        h('header', { class: 'career-head' },
          h('h2', null, `${plural(semesters.length, 'semestre', 'semestres')}${career.source === 'canvas' ? ' · se actualiza desde Canvas' : ''}`),
          editBox(career.name, rename, remove, App.state.careers.map(c => c.name))),
        semesters.map(sem => semesterBlock(App.state, sem, today)),
        addForm('Nuevo semestre, ej. Semestre 3', 'Agregar semestre', name => App.commit(Store.addSemester(App.state, career.id, name)[0]), semesters.map(s => s.name))));
  }

  App.views.carrera = (main, [id]) => careerPage(main, id);
})();
