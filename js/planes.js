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
    {
      id: 'medicina-unab',
      name: 'Medicina UNAB Concepción',
      kind: 'medicina',
      // Plan D.U.N° 54-2024, in force since the first semester of 2025, same curriculum on every UNAB campus.
      semesters: [
        ['Fundamentos de la Medicina I', 'Bases Morfológicas y Estructurales I', 'Biología Celular', 'Química General y Orgánica', 'Razonamiento Matemático Aplicado a la Medicina', 'Habilidades Comunicativas'],
        ['Fundamentos de la Medicina II', 'Bases Morfológicas y Estructurales II', 'Genética y Biología Molecular Humana', 'Bioestadística', 'Física Aplicada a la Medicina'],
        ['Psicología Médica', 'Bases Funcionales I', 'Microbiología y Parasitología', 'Epidemiología', 'Inglés I'],
        ['Bases Funcionales II', 'Medicina Familiar y Comunitaria', 'Medicina y Sociedad', 'Salud Pública', 'Inglés II'],
        ['Semiología', 'Bases Funcionales III', 'Farmacología', 'Integrador I', 'Inglés III'],
        ['Ética Médica', 'Clínica Médico Quirúrgica I', 'Neurología', 'Gestión en Salud', 'Métodos de Investigación', 'Inglés IV'],
        ['Clínica Médico Quirúrgica II', 'Dermatología', 'Otorrinolaringología', 'Psiquiatría', 'Medicina Basada en la Evidencia'],
        ['Clínica Médico Quirúrgica III', 'Traumatología y Ortopedia', 'Oftalmología', 'Urología', 'Medicina Legal y Forense', 'Pensamiento Crítico'],
        ['Pediatría y Cirugía Infantil', 'Obstetricia y Ginecología', 'Integrador II'],
        ['Internado de Pediatría', 'Internado de Obstetricia y Ginecología'],
        ['Internado de Cirugía', 'Internado de Medicina Interna'],
        ['Internado de Medicina Rural y Comunitaria', 'Internado de Psiquiatría', 'Internado Electivo', 'Integrador III'],
      ],
    },
  ];
  root.PLANES = PLANES;
  if (typeof module !== 'undefined') module.exports = PLANES;
})(typeof window !== 'undefined' ? window : globalThis);
