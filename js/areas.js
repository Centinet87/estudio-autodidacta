// Areas of knowledge. A career's area sets its colors, its drawings and how its sessions study.
(function (root) {
  // The 10 areas of Chile's official career classification (mifuturo.cl), plus a general fallback.
  // Order matters: the first area whose words match wins (veterinaria before medicina, pedagogía before historia).
  const AREAS = {
    agro: {
      name: 'Agro y ciencias del mar', mark: '❦',
      blurb: 'Se aprende reconociendo y aplicando: las sesiones cargan identificar especies y estructuras, diagramas de procesos y casos de terreno.',
      words: /veterinar|agronom|agricol|agropecuar|forestal|acuicult|pesquer|biologia marina|ciencias del mar|zootecn|enolog|recursos naturales|cultivo|fruticult|ganad|suelo/,
    },
    medicina: {
      name: 'Salud', mark: 'M',
      blurb: 'Mucho que memorizar y entender: las sesiones cargan más tarjetas, dibujar de memoria y preguntas de caso clínico.',
      words: /medicin|enfermer|kinesiolog|odontolog|obstetric|fonoaudiolog|tecnologia medica|terapia ocupacional|salud|farmac|anatom|fisiolog|patolog|semiolog|microbio|inmuno|genet|histolog|embriolog|bioquim|nutric|neurocien/,
    },
    educacion: {
      name: 'Educación', mark: 'A',
      blurb: 'Se aprende enseñando: las sesiones cargan autores y enfoques, planificar actividades y explicar el tema en voz alta como en una clase.',
      words: /pedagog|educac|parvular|didact|curricul|docen|profesorado/,
    },
    derecho: {
      name: 'Derecho', mark: '§',
      blurb: 'Se aprende con la norma al lado: las sesiones cargan leer artículos, resolver casos y fallos, y tarjetas de requisitos y conceptos.',
      words: /derecho|juridic|constitucion|penal|procesal|leyes|abogac|notari/,
    },
    tecnologia: {
      name: 'Tecnología', mark: '#',
      blurb: 'Se aprende construyendo: las sesiones cargan proyectos o código, problemas tipo prueba y tarjetas con cada error y cómo detectarlo.',
      words: /ingenier(?!ia comercial)|program|computac|informat|algoritm|software|tecnolog|construcc|industrial|telecomunic|automatiz|mecatron|electronic/,
    },
    ciencias: {
      name: 'Ciencias básicas', mark: '∑',
      blurb: 'Se aprende resolviendo: las sesiones cargan más problemas sin mirar la solución, ejemplos resueltos y tarjetas de fórmulas.',
      words: /fisica|matemat|aritmet|calculo|algebra|ecuacion|quimic|electric|magnet|estadist|biolog|geolog|astronom|mecanica|termodin/,
    },
    humanidades: {
      name: 'Humanidades', mark: '¶',
      blurb: 'Se aprende leyendo y escribiendo: las sesiones cargan lectura activa, escribir argumentos de memoria y tarjetas de conceptos, autores y fechas.',
      words: /historia|filosof|literat|letras|lengua|linguist|idioma|ingles|frances|aleman|traducc|teolog|\betica|humanidad|arqueolog|latin|griego/,
    },
    sociales: {
      name: 'Ciencias sociales', mark: 'Ψ',
      blurb: 'Se aprende aplicando teorías: las sesiones cargan casos reales, cuadros comparativos y tarjetas de conceptos y autores.',
      words: /psicolog|sociolog|antropolog|ciencia politica|politic|trabajo social|periodis|comunicacion|geograf|relaciones internac|social/,
    },
    negocios: {
      name: 'Administración y comercio', mark: '$',
      blurb: 'Se aprende con números y decisiones: las sesiones cargan ejercicios, casos de empresa y explicar en voz alta qué pasa en cada modelo.',
      words: /ingenieria comercial|economi|administr|negocio|contab|contador|auditor|finanz|marketing|comercial|emprend|gestion|empresa|turismo|hoteler/,
    },
    artes: {
      name: 'Arte y arquitectura', mark: '✎',
      blurb: 'Se aprende haciendo: las sesiones cargan práctica con tiempo, mirar referentes con intención y tarjetas de teoría y vocabulario.',
      words: /\barte|disen|music|arquitect|cine|teatro|danza|fotograf|audiovisual|pintura|escultur|armonia|solfeo/,
    },
    general: { name: 'General', mark: 'E', blurb: 'Mezcla pareja de tarjetas, tema nuevo y práctica.', words: null },
  };
  const KEYS = Object.keys(AREAS);

  const normalize = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /** The area a name belongs to, or null if no area's words appear in it. */
  function guess(text) {
    const name = normalize(text);
    return KEYS.find(k => AREAS[k].words && AREAS[k].words.test(name)) || null;
  }

  /** The area most of these names belong to; ties go to the area listed first. */
  function majority(names) {
    const counts = new Map();
    for (const area of names.map(guess).filter(Boolean)) counts.set(area, (counts.get(area) || 0) + 1);
    let best = null;
    for (const k of KEYS) if (counts.has(k) && (!best || counts.get(k) > counts.get(best))) best = k;
    return best;
  }

  const api = { AREAS, KEYS, guess, majority, normalize };
  root.Areas = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
