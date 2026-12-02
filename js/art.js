// Line drawings of objects that stand for a subject or a career (a heart, a magnet, a pill…), drawn for this app on a 24px grid.
(function (root) {
  const OBJECTS = {
    cell: { label: 'Célula', d: ['M12 3.5c4.7 0 8.5 3.8 8.5 8.5s-3.8 8.5-8.5 8.5S3.5 16.7 3.5 12 7.3 3.5 12 3.5z', 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z', 'M7 8.5h.01M16.5 15.5h.01M16 7.5h.01M7.5 16h.01'] },
    dna: { label: 'ADN', d: ['M8 3c0 4.5 8 4.5 8 9s-8 4.5-8 9', 'M16 3c0 4.5-8 4.5-8 9s8 4.5 8 9', 'M9 5h6M9.3 10h5.4M9.3 14h5.4M9 19h6'] },
    body: { label: 'Cuerpo', d: ['M12 2.5a2.2 2.2 0 1 0 0 4.4a2.2 2.2 0 1 0 0-4.4z', 'M7.5 9h9l-1.2 6.5h-1.6L13 21.5h-2l-.7-6H8.7z'] },
    layers: { label: 'Tejido', d: ['M4 8l8-4 8 4-8 4z', 'M4 12l8 4 8-4', 'M4 16l8 4 8-4'] },
    heart: { label: 'Corazón', d: ['M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z', 'M5 12h3.2l1.5-2.6 2.2 5 1.6-2.4H19'] },
    apple: { label: 'Manzana', d: ['M12 8.2c-2-1.6-6.2-1-6.6 3-.4 3.6 1.9 8.8 4.6 8.8 1 0 1.3-.5 2-.5s1 .5 2 .5c2.7 0 5-5.2 4.6-8.8-.4-4-4.6-4.6-6.6-3z', 'M12 8.2c0-2 .4-3.4 1.8-4.5', 'M12.6 5.6c1.5-1.1 3.6-.9 4.2.2-1.3.9-3.1 1-4.2-.2z'] },
    brain: { label: 'Cerebro', d: ['M12 6.2C12 5 10.7 4.5 9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3 3 0 0 0 6 17a3 3 0 0 0 3 2.5c1.4 0 3-1 3-2.5z', 'M12 6.2c0-1.2 1.3-1.7 3-1.7a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2 3 3 0 0 1-2 4.3 3 3 0 0 1-3 2.5c-1.4 0-3-1-3-2.5', 'M8 10c1.1 0 2 .7 2 2M16 10c-1.1 0-2 .7-2 2M8.5 15.5c.8 0 1.5-.5 1.5-1.3M15.5 15.5c-.8 0-1.5-.5-1.5-1.3'] },
    antibody: { label: 'Anticuerpo', d: ['M12 21v-8', 'M12 13L7.5 8.5M12 13l4.5-4.5', 'M7.5 8.5L5.3 6.3M16.5 8.5l2.2-2.2', 'M9.2 6.8L7 4.6M14.8 6.8L17 4.6'] },
    microbe: { label: 'Microbio', d: ['M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10z', 'M12 2.5V7M12 17v4.5M2.5 12H7M17 12h4.5M5.3 5.3l3.2 3.2M15.5 15.5l3.2 3.2M5.3 18.7l3.2-3.2M15.5 8.5l3.2-3.2', 'M10.5 11h.01M13.2 13.5h.01'] },
    thermometer: { label: 'Termómetro', d: ['M10 4.5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0z', 'M12 9v7.5', 'M16 6h2.5M16 9h2.5M16 12h2.5'] },
    microscope: { label: 'Microscopio', d: ['M9.6 3.2l3 1.1-2.4 6.6-3-1.1z', 'M8.2 12.5h5.6', 'M14.5 8.8a5 5 0 0 1 .3 8.7', 'M6 20.5h12M10 17.5h5'] },
    pill: { label: 'Remedio', d: ['M10.6 5.3a4.6 4.6 0 0 1 6.5 6.5l-5.8 5.8a4.6 4.6 0 0 1-6.5-6.5z', 'M7.8 8.1l6.5 6.5'] },
    stethoscope: { label: 'Estetoscopio', d: ['M5 3h2M13 3h2', 'M6 3v5a4 4 0 0 0 8 0V3', 'M10 12v2.5a4.5 4.5 0 0 0 9 0V13', 'M19 9a2 2 0 1 0 0 4a2 2 0 1 0 0-4z'] },
    clipboard: { label: 'Ficha clínica', d: ['M9 3.5h6v3H9z', 'M9 5H6.5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H15', 'M12 10.5v6M9 13.5h6'] },
    chart: { label: 'Gráfico', d: ['M4 20.5h16', 'M6.5 20.5v-5M10.5 20.5v-9M14.5 20.5v-6.5M18.5 20.5V5', 'M5 11l4-4 4 3 6-6'] },
    magnet: { label: 'Imán', d: ['M5.5 4h4.5v8a2 2 0 0 0 4 0V4h4.5v8a6.5 6.5 0 0 1-13 0z', 'M5.5 8H10M14 8h4.5'] },
    bolt: { label: 'Rayo', d: ['M13.5 2.5L5 13.5h6.5l-1 8 8.5-11h-6.5z'] },
    circuit: { label: 'Circuito', d: ['M2.5 12H6l1.5-3.5 3 7 3-7 3 7 1.5-3.5h3.5'] },
    graph: { label: 'Función', d: ['M4 3.5v17h16.5', 'M6.5 16.5c3 0 3-9.5 6-9.5s3 6 7 6'] },
    atom: { label: 'Átomo', d: ['M12 10.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z', 'M12 3c2.4 0 3.5 4 3.5 9s-1.1 9-3.5 9-3.5-4-3.5-9 1.1-9 3.5-9z', 'M4.2 7.5c1.2-2.1 5.3-1 9.6 1.5s7.2 5.7 6 7.8-5.3 1-9.6-1.5-7.2-5.7-6-7.8z', 'M19.8 7.5c-1.2-2.1-5.3-1-9.6 1.5s-7.2 5.7-6 7.8 5.3 1 9.6-1.5 7.2-5.7 6-7.8z'] },
    flask: { label: 'Matraz', d: ['M9 3h6M10 3v6l-5.4 9.4A1.7 1.7 0 0 0 6.1 21h11.8a1.7 1.7 0 0 0 1.5-2.6L14 9V3', 'M7.5 15h9'] },
    wrench: { label: 'Herramienta', d: ['M14.5 4.5a4 4 0 0 0-4.9 5.2L4 15.3a1.9 1.9 0 0 0 2.7 2.7l5.6-5.6a4 4 0 0 0 5.2-4.9l-2.4 2.4-2.3-.6-.6-2.3z'] },
    bulb: { label: 'Ampolleta', d: ['M9 18h6M10 21h4', 'M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.1h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z'] },
    people: { label: 'Equipo', d: ['M9 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6z', 'M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6', 'M16 5.5a2.5 2.5 0 0 1 0 5M18 14.5c1.8.7 3 2.5 3 4.5'] },
    column: { label: 'Columna', d: ['M3 8L12 3.5 21 8z', 'M5 10.5h14', 'M6.5 10.5v7M10.5 10.5v7M13.5 10.5v7M17.5 10.5v7', 'M4.5 17.5h15M3 20.5h18'] },
    quill: { label: 'Pluma', d: ['M20 3.5C12 4 7 9 7.5 16.5', 'M20 3.5C19.5 11 14 15.5 7.5 16.5', 'M7.5 16.5L4 20.5', 'M11 13l4-4'] },
    speech: { label: 'Idioma', d: ['M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', 'M7.5 9.5h9M7.5 12.5h6'] },
    globe: { label: 'Mundo', d: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M3 12h18', 'M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z'] },
    scales: { label: 'Balanza', d: ['M12 3.5v17M8 20.5h8', 'M5 6.5h14', 'M5 6.5L2 13.5a3 3 0 0 0 6 0L5 6.5', 'M19 6.5l-3 7a3 3 0 0 0 6 0l-3-7'] },
    chalkboard: { label: 'Pizarra', d: ['M3 4.5h18v11H3z', 'M7 19.5l2-4M17 19.5l-2-4', 'M6.5 8.5h6M6.5 11.5h4'] },
    megaphone: { label: 'Megáfono', d: ['M3 10v4a1 1 0 0 0 1 1h2l8 4.5v-15L6 9H4a1 1 0 0 0-1 1z', 'M6 15l1.5 5H10l-1-3.7', 'M17.5 9a4 4 0 0 1 0 6'] },
    coins: { label: 'Monedas', d: ['M9 4c3.3 0 6 1.1 6 2.5S12.3 9 9 9 3 7.9 3 6.5 5.7 4 9 4z', 'M3 6.5v4c0 1.4 2.7 2.5 6 2.5', 'M3 10.5v4c0 1.4 2.7 2.5 6 2.5', 'M15 11c3.3 0 6 1.1 6 2.5S18.3 16 15 16s-6-1.1-6-2.5S11.7 11 15 11z', 'M9 13.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4'] },
    briefcase: { label: 'Maletín', d: ['M4 7.5h16a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z', 'M9 7.5v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2', 'M3 13h18M11 13v2h2v-2'] },
    palette: { label: 'Paleta', d: ['M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-.8-1.5-.8-2.5S14 15 15 15h2.5a3.5 3.5 0 0 0 3.5-3.5C21 6.8 17 3 12 3z', 'M7.5 10a1 1 0 1 0 0 2a1 1 0 1 0 0-2zM10 6a1 1 0 1 0 0 2a1 1 0 1 0 0-2zM15 6a1 1 0 1 0 0 2a1 1 0 1 0 0-2z'] },
    music: { label: 'Música', d: ['M9 18V5.5l11-2V16', 'M9 9.5l11-2', 'M6.5 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5zM17.5 13.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z'] },
    compass: { label: 'Compás', d: ['M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4z', 'M11 6.8L6 20.5M13 6.8l5 13.7', 'M7.8 15.5c2.7 1.3 5.7 1.3 8.4 0'] },
    camera: { label: 'Cámara', d: ['M4 7.5h3.5L9 5h6l1.5 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z', 'M12 9.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z'] },
    code: { label: 'Código', d: ['M8 7l-5 5 5 5M16 7l5 5-5 5M14 4.5l-4 15'] },
    gear: { label: 'Engranaje', d: ['M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z', 'M10.6 3h2.8l.5 2.3 1.6.7 2-1.3 2 2-1.3 2 .7 1.6 2.3.5v2.8l-2.3.5-.7 1.6 1.3 2-2 2-2-1.3-1.6.7-.5 2.3h-2.8l-.5-2.3-1.6-.7-2 1.3-2-2 1.3-2-.7-1.6L3 13.4v-2.8l2.3-.5.7-1.6-1.3-2 2-2 2 1.3 1.6-.7z'] },
    chip: { label: 'Chip', d: ['M7 7h10v10H7z', 'M10 10h4v4h-4z', 'M9.5 3.5V7M14.5 3.5V7M9.5 17v3.5M14.5 17v3.5M3.5 9.5H7M3.5 14.5H7M17 9.5h3.5M17 14.5h3.5'] },
    leaf: { label: 'Hoja', d: ['M5 19C5 10 10 4.5 20 4c0 9.5-5.5 15-15 15z', 'M5 19c3-4.5 6.5-8 10.5-10.5'] },
    paw: { label: 'Huella', d: ['M12 12.5c-2.8 0-5 2.6-5 4.6 0 1.6 1.3 2.4 2.6 2.4 1 0 1.6-.6 2.4-.6s1.4.6 2.4.6c1.3 0 2.6-.8 2.6-2.4 0-2-2.2-4.6-5-4.6z', 'M8.5 4.5a1.6 2 0 1 0 0 4a1.6 2 0 1 0 0-4zM15.5 4.5a1.6 2 0 1 0 0 4a1.6 2 0 1 0 0-4zM4.5 9a1.5 1.8 0 1 0 0 3.6a1.5 1.8 0 1 0 0-3.6zM19.5 9a1.5 1.8 0 1 0 0 3.6a1.5 1.8 0 1 0 0-3.6z'] },
    fish: { label: 'Pez', d: ['M3 12c3-4.5 8.5-6 13-3l4-3v12l-4-3c-4.5 3-10 1.5-13-3z', 'M7.5 11h.01'] },
    book: { label: 'Libro', d: ['M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z', 'M4 20a2 2 0 0 0 2 2h13v-4', 'M8 7h7'] },
  };

  // First match wins, so the more specific words go first (fisiopatología before patología and fisiología).
  const RULES = [
    [/veterinar|animal|zoolog|ganad|zootecn/, 'paw'], [/acuicult|pesquer|marin|ocean|ictiolog/, 'fish'],
    [/agronom|cultivo|fruticult|forestal|botanic|suelo|planta|vegetal/, 'leaf'],
    [/fisiopatolog/, 'thermometer'], [/patolog/, 'microscope'], [/genet|adn|herencia/, 'dna'], [/bioquim|biolog|celul/, 'cell'],
    [/histolog|embriolog|tejido/, 'layers'], [/anatom/, 'body'], [/fisiolog|cardio|corazon/, 'heart'], [/nutric|aliment|diet/, 'apple'],
    [/neuro|cerebr|psico/, 'brain'], [/inmuno/, 'antibody'], [/microbio|virus|bacteri|infecc/, 'microbe'], [/farmac/, 'pill'],
    [/semiolog|examen fisico/, 'stethoscope'], [/medicina interna|hospital|clinica/, 'clipboard'], [/epidemio|estadist|salud publica/, 'chart'],
    [/magnet|electric|electromag/, 'magnet'], [/circuit|electron/, 'circuit'], [/ecuacion|calculo|algebra|matemat|diferencial/, 'graph'],
    [/fisica|mecanica|ondas/, 'atom'], [/quimic/, 'flask'], [/program|computac|informat|algoritm|software/, 'code'],
    [/historia|arqueolog|filosof|etica/, 'column'], [/literat|redacc|escritura|poesia|letras/, 'quill'],
    [/ingles|idioma|frances|aleman|japones|chino|portugues|linguist|lengua/, 'speech'], [/geograf|relaciones internac|politic/, 'globe'],
    [/derecho|juridic|constitucion|penal|procesal|legal/, 'scales'], [/pedagog|educac|didact|curricul/, 'chalkboard'],
    [/periodis|comunicacion|marketing|publicidad/, 'megaphone'], [/economi|finanz|contab|tribut/, 'coins'], [/administr|negocio|empresa/, 'briefcase'],
    [/disen|arquitect/, 'compass'], [/music|armonia|solfeo/, 'music'], [/cine|fotograf|audiovisual/, 'camera'], [/\barte|pintura|dibujo/, 'palette'],
    [/sociolog|antropolog|trabajo social/, 'people'], [/industrial|manufactur|maquin|robot|procesos|mecatron/, 'gear'],
    [/redes|hardware|digital|telecomunic|sistemas operativos/, 'chip'],
    [/practica|taller|laborator|ingenier/, 'wrench'], [/innova|emprend|creativ/, 'bulb'], [/gestion|equipo|lideraz|sumate/, 'people'],
  ];

  const KIND_OBJECTS = {
    agro: ['leaf', 'paw', 'fish', 'microscope', 'flask', 'chart'],
    tecnologia: ['code', 'gear', 'chip', 'circuit', 'bolt', 'wrench'],
    derecho: ['scales', 'book', 'column', 'clipboard', 'quill', 'people'],
    educacion: ['chalkboard', 'apple', 'book', 'people', 'bulb', 'quill'],
    humanidades: ['book', 'column', 'quill', 'speech', 'globe', 'bulb'],
    sociales: ['people', 'globe', 'brain', 'megaphone', 'chart', 'chalkboard'],
    negocios: ['coins', 'chart', 'briefcase', 'bulb', 'people', 'megaphone'],
    artes: ['palette', 'music', 'compass', 'camera', 'quill', 'bulb'],
    medicina: ['heart', 'dna', 'stethoscope', 'pill', 'microscope', 'brain'],
    ciencias: ['atom', 'magnet', 'graph', 'flask', 'bolt', 'microscope'],
    general: ['book', 'bulb', 'chart', 'flask'],
  };

  const normalize = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /** The object chosen for the subject, or the one its name suggests, or the first of its career's kind. */
  function guessObject(subject, kind) {
    if (OBJECTS[subject.icon]) return subject.icon;
    const name = normalize(subject.name);
    const rule = RULES.find(([re]) => re.test(name));
    return rule ? rule[1] : (KIND_OBJECTS[kind] || KIND_OBJECTS.general)[0];
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function draw(key, { size = 48, stroke = 1.5, cls = 'art' } = {}) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    const attrs = { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': stroke, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: cls };
    for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, String(v));
    for (const d of (OBJECTS[key] || OBJECTS.book).d) {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      svg.append(path);
    }
    return svg;
  }

  const api = { OBJECTS, KIND_OBJECTS, guessObject, draw };
  root.Art = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
