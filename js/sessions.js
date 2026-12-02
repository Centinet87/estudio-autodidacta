// What each study session asks you to do, by kind of career. Pure data and phase builders for the timer.
(function (root) {
  const REPASAR = ['#repasar', 'Abrir el repaso'];
  const EXAMENES = ['#examenes', 'Abrir los exámenes'];

  // Endless sessions rotate through these blocks so a long session mixes retrieval, new material and practice.
  const BLOCKS = {
    general: [
      { label: 'Tarjetas', hint: 'Repasa las tarjetas pendientes. Responde en voz alta o por escrito antes de darla vuelta.', link: REPASAR },
      { label: 'Tema nuevo', hint: 'Avanza con material nuevo. Cada 10 minutos cierra el libro y explícate lo que leíste.' },
      { label: 'Recordar y practicar', hint: 'Primero, sin material, escribe lo que recuerdes de hoy. Después resuelve preguntas o un examen de práctica. Cada error o laguna, a una tarjeta.', notes: true, cards: true, link: EXAMENES },
    ],
    medicina: [
      { label: 'Tarjetas', hint: 'Repasa las tarjetas pendientes. Di la respuesta completa antes de darla vuelta: mecanismo, no solo el nombre.', link: REPASAR },
      { label: 'Tema nuevo', hint: 'Estudia un tema y ancla cada concepto a un caso: qué síntoma o signo produce y por qué. Dibuja las vías y estructuras.' },
      { label: 'Recordar y casos', hint: 'Sin mirar, dibuja o escribe lo de hoy. Después resuelve preguntas tipo caso clínico. Cada laguna, a una tarjeta.', notes: true, cards: true, link: EXAMENES },
    ],
    ciencias: [
      { label: 'Teoría y ejemplos', hint: 'Lee la teoría con lápiz en mano y rehace los ejemplos resueltos sin mirar la solución. Anota de dónde sale cada fórmula.' },
      { label: 'Problemas', hint: 'Resuelve problemas sin mirar la solución: dibuja el diagrama, escribe los datos con unidades y revisa si el resultado tiene sentido.', notes: true, link: EXAMENES },
      { label: 'Fórmulas y errores', hint: 'Repasa tus tarjetas de fórmulas y conceptos. Cada error de los problemas, a una tarjeta: qué hiciste mal y cuál era el paso correcto.', cards: true, link: REPASAR },
    ],
    humanidades: [
      { label: 'Lectura activa', hint: 'Lee con lápiz: marca la idea central de cada sección, escribe preguntas al margen y resume cada parte en una frase tuya.' },
      { label: 'Escribir y argumentar', hint: 'Sin mirar, escribe un párrafo que explique y defienda la idea central del texto, con autores, fechas y conceptos.', notes: true },
      { label: 'Conceptos y fechas', hint: 'Repasa tus tarjetas de conceptos, autores y fechas. Cada cosa que no recordaste al escribir, a una tarjeta.', cards: true, link: REPASAR },
    ],
    sociales: [
      { label: 'Conceptos y autores', hint: 'Repasa tus tarjetas. Para cada concepto, di quién lo propuso y un ejemplo propio antes de darla vuelta.', link: REPASAR },
      { label: 'Casos', hint: 'Aplica la teoría o la norma a un caso real o una noticia: qué concepto explica lo que pasa y qué diría cada autor o artículo.', notes: true, link: EXAMENES },
      { label: 'Comparar', hint: 'Compara dos teorías, escuelas o normas en un cuadro: en qué se parecen, en qué difieren y cuándo se usa cada una.', notes: true, cards: true },
    ],
    negocios: [
      { label: 'Conceptos y fórmulas', hint: 'Repasa tus tarjetas de conceptos y fórmulas. Di qué mide cada fórmula y cuándo se usa.', link: REPASAR },
      { label: 'Ejercicios y casos', hint: 'Resuelve ejercicios numéricos o un caso de empresa: escribe los supuestos, calcula y di qué decisión tomarías.', notes: true, link: EXAMENES },
      { label: 'Explicar el modelo', hint: 'Explica en voz alta un gráfico o modelo: qué pasa si sube el precio, la tasa o la demanda. Lo que no puedas explicar, a una tarjeta.', cards: true },
    ],
    artes: [
      { label: 'Referentes', hint: 'Mira obras o piezas de referencia con intención: anota qué decidió el autor en composición, color, ritmo o forma.', notes: true },
      { label: 'Práctica', hint: 'Ejercicio práctico con tiempo: boceto, escala, lectura o maqueta. Lo importante es producir, no dejarlo perfecto.' },
      { label: 'Teoría y vocabulario', hint: 'Repasa tus tarjetas de teoría, técnicas y vocabulario. Lo que aplicaste en la práctica sin saber nombrarlo, a una tarjeta.', cards: true, link: REPASAR },
    ],
    tecnologia: [
      { label: 'Construir', hint: 'Avanza en algo concreto: un programa, un circuito, un cálculo de diseño o una parte del proyecto. Antes, escribe qué debe hacer y cómo vas a saber que funciona.', notes: true },
      { label: 'Problemas', hint: 'Resuelve problemas tipo prueba sin mirar la solución. Escribe supuestos y unidades, y revisa si el resultado tiene sentido.', notes: true, link: EXAMENES },
      { label: 'Errores y conceptos', hint: 'Repasa tus tarjetas. Cada error o bug de hoy, a una tarjeta: qué falló, por qué y cómo se detecta.', cards: true, link: REPASAR },
    ],
    derecho: [
      { label: 'Norma y doctrina', hint: 'Lee los artículos del tema con el código al lado. Para cada uno: a quién se aplica, qué exige y qué pasa si no se cumple.' },
      { label: 'Casos', hint: 'Resuelve un caso práctico o analiza un fallo: hechos, problema jurídico, norma aplicable y conclusión.', notes: true, link: EXAMENES },
      { label: 'Conceptos y artículos', hint: 'Repasa tus tarjetas de conceptos, requisitos y artículos. Cada requisito que olvidaste en el caso, a una tarjeta.', cards: true, link: REPASAR },
    ],
    educacion: [
      { label: 'Autores y enfoques', hint: 'Repasa tus tarjetas de autores, enfoques y conceptos. Para cada uno, piensa cómo se vería en una sala de clases.', link: REPASAR },
      { label: 'Planificar', hint: 'Diseña una actividad o una clase corta con lo que estudiaste: objetivo, actividad y cómo vas a saber si aprendieron.', notes: true },
      { label: 'Explicar', hint: 'Explica el tema en voz alta como si hicieras la clase. Donde te trabes, a una tarjeta.', cards: true, link: EXAMENES },
    ],
    agro: [
      { label: 'Identificar', hint: 'Repasa tus tarjetas de especies, estructuras y nombres. Di cómo reconocerías cada una en terreno.', link: REPASAR },
      { label: 'Procesos', hint: 'Estudia un proceso (ciclo de cultivo, manejo, reproducción o enfermedad) y dibújalo como diagrama: etapas, tiempos y qué lo afecta.', notes: true },
      { label: 'Problemas de terreno', hint: 'Resuelve un caso o ejercicio aplicado: dosis, rendimiento, diagnóstico o manejo. Cada laguna, a una tarjeta.', cards: true, link: EXAMENES },
    ],
  };

  const SHORT_RESTS = [
    'Levántate y estírate: cuello, espalda y muñecas.',
    'Toma agua y mira algo lejano por 20 segundos.',
    'Camina un poco. Nada de redes sociales: cansan la misma atención que usas para estudiar.',
  ];
  const LONG_REST = 'Aléjate de la pantalla. Come algo, toma agua, sal a caminar o acuéstate unos minutos con los ojos cerrados.';

  const blocksFor = kind => BLOCKS[kind] || BLOCKS.general;

  function endlessPhases({ work, rest, longRest, every }, kind) {
    const blocks = blocksFor(kind);
    return Array.from({ length: every }, (_, i) => [
      { ...blocks[i % blocks.length], minutes: work, work: true },
      i === every - 1
        ? { label: 'Descanso largo', minutes: longRest, work: false, hint: LONG_REST }
        : { label: 'Descanso', minutes: rest, work: false, hint: SHORT_RESTS[i % SHORT_RESTS.length] },
    ]).flat();
  }

  // The guided session keeps its four timed steps; what you do in each one depends on the kind.
  const GUIDED = {
    general: [
      { label: 'Tarjetas', hint: 'Repasa las tarjetas pendientes. Escribe la respuesta antes de darla vuelta.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Sin mirar nada, escribe lo que recuerdes del tema anterior. Lo que no salga, anótalo para revisarlo.' },
      { label: 'Tema nuevo', hint: 'Estudia en bloques de unos 10 minutos. Al final de cada bloque cierra el material y explícate qué entendiste y por qué es así.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Cierra todo. Escribe lo que aprendiste hoy y convierte cada error o duda en una tarjeta (pregunta | respuesta).' },
    ],
    medicina: [
      { label: 'Tarjetas', hint: 'Repasa las tarjetas pendientes. Di el mecanismo completo antes de darla vuelta.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Sin mirar, dibuja la estructura o la vía del tema anterior y explica qué pasa si falla.' },
      { label: 'Tema nuevo', hint: 'Estudia en bloques de 10 minutos. Al cerrar cada bloque, piensa en un paciente: qué tendría y por qué.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Escribe lo que aprendiste hoy como si se lo explicaras a un paciente, y convierte cada duda en una tarjeta.' },
    ],
    ciencias: [
      { label: 'Fórmulas', hint: 'Repasa tus tarjetas de fórmulas. Escribe cada una con sus unidades antes de darla vuelta.', link: REPASAR },
      { label: 'Problema sin mirar', notes: true, hint: 'Resuelve un problema del tema anterior sin apuntes. Donde te trabes, anota qué faltaba.' },
      { label: 'Teoría y ejemplos', hint: 'Lee la teoría nueva y rehace los ejemplos resueltos tapando la solución. Después intenta uno parecido solo.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Anota los errores de hoy y conviértelos en tarjetas: el paso que fallaste | el paso correcto.' },
    ],
    humanidades: [
      { label: 'Tarjetas', hint: 'Repasa tus tarjetas de conceptos, autores y fechas.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Sin mirar, escribe el argumento o la cronología del tema anterior en cinco líneas.' },
      { label: 'Lectura', hint: 'Lee el texto nuevo con lápiz. Cada 10 minutos, resume en una frase lo que dice y anota una pregunta que te deje.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Escribe la tesis del texto con tus palabras y si estás de acuerdo. Cada concepto nuevo, a una tarjeta.' },
    ],
    sociales: [
      { label: 'Tarjetas', hint: 'Repasa tus tarjetas de conceptos, autores y normas.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Sin mirar, explica un concepto clave del tema anterior con un ejemplo de la vida real.' },
      { label: 'Tema nuevo', hint: 'Estudia el tema y arma un esquema: concepto, autor o norma, y un ejemplo para cada uno.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Aplica lo de hoy a una noticia o caso que conozcas. Cada duda, a una tarjeta.' },
    ],
    negocios: [
      { label: 'Tarjetas', hint: 'Repasa tus tarjetas de conceptos y fórmulas.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Resuelve sin apuntes un ejercicio corto del tema anterior.' },
      { label: 'Tema nuevo', hint: 'Estudia la teoría nueva y créale un ejemplo numérico propio con una empresa inventada.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Escribe qué decisión cambia con lo que aprendiste hoy. Cada fórmula o concepto nuevo, a una tarjeta.' },
    ],
    artes: [
      { label: 'Tarjetas', hint: 'Repasa tus tarjetas de teoría, técnicas y vocabulario.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Un boceto rápido o un ejercicio técnico corto, sin referencia.' },
      { label: 'Técnica nueva', hint: 'Estudia la técnica o la teoría nueva y aplícala de inmediato en un ejercicio pequeño.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Anota qué funcionó, qué no y qué vas a probar mañana. Cada término nuevo, a una tarjeta.' },
    ],
    tecnologia: [
      { label: 'Tarjetas', hint: 'Repasa tus tarjetas de conceptos y errores frecuentes.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Rehace sin mirar un ejercicio o un trozo de código del tema anterior.' },
      { label: 'Tema nuevo', hint: 'Lee la teoría y pruébala de inmediato: haz funcionar un ejemplo y después cámbialo para ver qué se rompe.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Anota qué funcionó, qué falló y por qué. Cada error, a una tarjeta.' },
    ],
    derecho: [
      { label: 'Tarjetas', hint: 'Repasa tus tarjetas de conceptos, requisitos y artículos.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Sin mirar, enumera los requisitos o elementos de la institución que viste la última vez.' },
      { label: 'Tema nuevo', hint: 'Estudia la institución nueva: concepto, requisitos, efectos y excepciones. Busca el artículo de cada parte.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Aplica lo de hoy a un caso inventado en cinco líneas. Cada requisito o artículo nuevo, a una tarjeta.' },
    ],
    educacion: [
      { label: 'Tarjetas', hint: 'Repasa tus tarjetas de autores, enfoques y conceptos.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Sin mirar, explica en cinco líneas el enfoque o el autor del tema anterior.' },
      { label: 'Tema nuevo', hint: 'Estudia el tema y anota un ejemplo de aula para cada idea.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Escribe cómo usarías lo de hoy en una clase real. Cada concepto nuevo, a una tarjeta.' },
    ],
    agro: [
      { label: 'Tarjetas', hint: 'Repasa tus tarjetas de especies, estructuras y conceptos.', link: REPASAR },
      { label: 'Calentamiento', notes: true, hint: 'Sin mirar, dibuja el proceso o el ciclo del tema anterior.' },
      { label: 'Tema nuevo', hint: 'Estudia el tema nuevo y conéctalo con algo que hayas visto en terreno o en una foto.' },
      { label: 'Cierre', notes: true, cards: true, hint: 'Anota qué harías distinto en terreno con lo de hoy. Cada nombre o concepto nuevo, a una tarjeta.' },
    ],
  };
  const GUIDED_KEYS = ['cards', 'warmup', 'learn', 'close'];

  function guidedPhases(session, kind) {
    return (GUIDED[kind] || GUIDED.general).map((step, i) => ({ ...step, minutes: session[GUIDED_KEYS[i]], work: true }));
  }

  const api = { endlessPhases, guidedPhases };
  root.Sessions = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
