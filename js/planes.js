// Official study plans a user can add as a career in one tap. One array of course names per semester.
(function (root) {
  const PLANES = [
    {
      id: 'derecho-unab',
      name: 'Derecho UNAB Concepción',
      kind: 'derecho',
      // Plan DUN°11-2022, same curriculum on every UNAB campus.
      semesters: [
        ['Habilidades Comunicativas', 'Introducción al Derecho', 'Historia del Derecho', 'Instituciones Políticas y Derecho Constitucional Orgánico', 'Derecho Romano'],
        ['Nociones de Economía', 'Teoría de los Derechos y Acciones Constitucionales', 'Fundamentos de Derecho Privado', 'Interpretación y Argumentación', 'Inglés I'],
        ['Pensamiento Crítico', 'Derechos Fundamentales', 'Negocio Jurídico y Teoría General de las Obligaciones', 'Derecho Procesal Parte General', 'Inglés II'],
        ['Fundamentos del Derecho Comercial y Teoría General de los Títulos de Crédito', 'Derecho Internacional Público', 'Derecho de los Bienes', 'Normas Comunes a Todo Procedimiento', 'Inglés III'],
        ['Principios Fundamentales del Derecho Penal y de la Pena', 'Derecho Administrativo I', 'Cumplimiento e Incumplimiento de las Obligaciones Contractuales', 'Procedimientos Declarativos', 'Seminario de Integración', 'Inglés IV'],
        ['Derecho Societario', 'Parte General del Derecho Penal', 'Derecho Administrativo II', 'Responsabilidad Extracontractual', 'Derecho Laboral', 'Ejecución y Recursos'],
        ['Derecho Tributario', 'Parte Especial del Derecho Penal', 'Contratos', 'Destrezas de Asesoría Legal', 'Derecho Procesal Penal', 'Derecho, Innovación y Tecnología'],
        ['Litigación Oral', 'Ética Profesional', 'Derecho de Familia', 'Redacción Forense', 'Negociación y Mediación', 'Seminario de Doctrina y Jurisprudencia'],
        ['Electivo I', 'Seminario de Investigación', 'Derecho Sucesorio', 'Consultorio Jurídico I', 'Derecho, Género e Inclusión'],
        ['Electivo II', 'Electivo III', 'Electivo IV', 'Consultorio Jurídico II', 'Actividad Final de Graduación'],
      ],
    },
  ];
  root.PLANES = PLANES;
  if (typeof module !== 'undefined') module.exports = PLANES;
})(typeof window !== 'undefined' ? window : globalThis);
