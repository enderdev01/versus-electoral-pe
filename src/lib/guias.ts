/**
 * Guías ciudadanas. Para agregar una: un elemento más en GUIAS. La página, el
 * índice y el sitemap salen de aquí. Cada dato legal lleva su fuente.
 */

export interface Seccion {
  titulo: string;
  parrafos?: string[];
  pasos?: string[];
}

export interface Guia {
  slug: string;
  titulo: string;
  resumen: string;
  secciones: Seccion[];
  fuentes: Array<{ texto: string; url: string }>;
  /** AAAA-MM-DD de la última revisión. */
  revisada: string;
}

export const GUIAS: Guia[] = [
  {
    slug: "pedir-informacion",
    titulo: "Cómo pedirle información a tu municipalidad",
    resumen: "Cualquier persona puede pedir un contrato, un presupuesto o el avance de una obra. Tienen 10 días hábiles para responder.",
    secciones: [
      {
        titulo: "Qué puedes pedir",
        parrafos: [
          "Documentos que la municipalidad ya tiene: contratos, órdenes de compra, planillas, actas del concejo, expedientes de una obra o cuánto gastó en un servicio.",
          "No tienes que explicar para qué los quieres.",
        ],
      },
      {
        titulo: "Cómo hacerlo",
        pasos: [
          "Busca en la web de tu municipalidad el formulario de acceso a la información pública, o preséntalo por mesa de partes.",
          "Pide algo concreto. En vez de “información sobre seguridad”, escribe “contratos de cámaras de vigilancia firmados entre enero y junio de 2027”.",
          "Pide la respuesta por correo electrónico: así no pagas. Si la quieres impresa, solo pagas las copias.",
          "Guarda el número de tu solicitud y la fecha.",
        ],
      },
      {
        titulo: "Si no te responden",
        parrafos: [
          "La entidad tiene 10 días hábiles. Si necesita más tiempo debe decírtelo con una nueva fecha y su motivo.",
          "Si te lo niegan o no contestan, tienes 15 días para apelar ante el Tribunal de Transparencia y Acceso a la Información Pública, que resuelve en 10 días hábiles.",
        ],
      },
    ],
    fuentes: [
      { texto: "Solicitar acceso a la información pública, gob.pe", url: "https://www.gob.pe/20399-solicitar-acceso-a-la-informacion-publica" },
    ],
    revisada: "2026-12-14",
  },
  {
    slug: "revocatoria",
    titulo: "Revocatoria: cómo se saca a un alcalde con votos",
    resumen: "Se puede una sola vez por mandato, en el tercer año y con las firmas del 25% de los electores del distrito.",
    secciones: [
      {
        titulo: "Cuándo se puede",
        parrafos: [
          "La consulta se hace el segundo domingo de junio del tercer año de mandato. Para los alcaldes que asumen en 2027 es el 10 de junio de 2029.",
          "El kit para juntar firmas se puede pedir a la ONPE desde junio del segundo año, es decir, desde junio de 2028.",
        ],
      },
      {
        titulo: "Qué se necesita",
        pasos: [
          "Comprar el kit electoral en la ONPE. La solicitud va contra una autoridad en particular y tiene que explicar los motivos, aunque no hace falta probarlos.",
          "Juntar firmas del 25% de los electores del distrito.",
          "Presentarlas. Si la ONPE rechaza la solicitud, se puede apelar al JNE.",
          "Si se admite, el JNE convoca a la consulta y el distrito vota sí o no.",
        ],
      },
      {
        titulo: "Qué pasa si gana el sí",
        parrafos: [
          "No hay elecciones nuevas. Asume el primer regidor de la misma lista y completa el periodo.",
          "Quien fue revocado no puede postular a esa municipalidad en la siguiente elección.",
        ],
      },
    ],
    fuentes: [
      { texto: "Ley 30315, que modifica la Ley 26300, El Peruano", url: "https://busquedas.elperuano.pe/dispositivo/NL/1220807-1" },
    ],
    revisada: "2026-12-14",
  },
  {
    slug: "quien-asume",
    titulo: "Por qué el más votado no siempre es el alcalde",
    resumen: "En 2026 pasó en Lima, en San Juan de Lurigancho y en El Agustino: ganó la lista, pero el cargo es para otra persona o sigue sin definirse.",
    secciones: [
      {
        titulo: "Se vota por una lista",
        parrafos: [
          "El voto municipal elige una lista completa: alcalde y regidores. La ONPE cuenta los votos de cada lista. Quién ocupa el cargo lo proclama el jurado electoral.",
          "Si quien encabeza la lista no puede asumir, el cargo no pasa al segundo más votado: se queda en la misma lista.",
        ],
      },
      {
        titulo: "La regla que cambió todo en 2026",
        parrafos: [
          "La Constitución prohíbe que un alcalde sea reelegido de inmediato. Varios alcaldes en funciones postularon como regidores en listas que después ganaron.",
          "El JNE resolvió que quienes gobernaron entre 2023 y 2026 tampoco pueden volver a la alcaldía por esa vía.",
        ],
      },
      {
        titulo: "Cómo quedó cada caso",
        pasos: [
          "Lima Metropolitana: la lista de Rafael López Aliaga fue la más votada y el JNE proclamó alcaldesa a Jeanette Alonzo.",
          "San Juan de Lurigancho: el JNE ordenó proclamar a Margiori Mejía y no a Jesús Maldonado.",
          "El Agustino: el jurado dejó vacante la alcaldía y designó a Richard Soria como primer regidor.",
        ],
      },
    ],
    fuentes: [
      { texto: "Proclamación de Jeanette Alonzo, El Peruano", url: "https://elperuano.pe/noticia/309708-proclaman-a-jeanette-alonzo-como-alcaldesa-de-lima-2027-2030" },
      { texto: "Resolución sobre San Juan de Lurigancho, Caretas", url: "https://caretas.pe/edicion_2761/mar-de-fondo-36/" },
      { texto: "Decisión sobre El Agustino, Correo", url: "https://diariocorreo.pe/politica/jee-frena-la-reeleccion-encubierta-de-el-agustino-noticia/" },
    ],
    revisada: "2026-12-14",
  },
  {
    slug: "jne-onpe-reniec",
    titulo: "JNE, ONPE y Reniec: quién hace qué",
    resumen: "Tres instituciones, tres tareas. Saber a cuál acudir te ahorra tiempo cuando algo falla.",
    secciones: [
      {
        titulo: "ONPE: organiza y cuenta",
        parrafos: ["Prepara la votación, sortea a los miembros de mesa, define tu local y publica el conteo de votos."],
      },
      {
        titulo: "JNE: decide y proclama",
        parrafos: [
          "Inscribe a los partidos y a los candidatos, resuelve las tachas y apelaciones y proclama a quienes ganaron. Ahí se registran los planes de gobierno que usamos en esta web.",
        ],
      },
      {
        titulo: "Reniec: sabe quién vota",
        parrafos: ["Emite el DNI y arma el padrón de electores. Si te mudaste, la dirección de tu DNI define dónde votas."],
      },
    ],
    fuentes: [
      { texto: "Jurado Nacional de Elecciones", url: "https://portal.jne.gob.pe/" },
      { texto: "Oficina Nacional de Procesos Electorales", url: "https://www.gob.pe/onpe" },
      { texto: "Reniec", url: "https://www.gob.pe/reniec" },
    ],
    revisada: "2026-12-14",
  },
  {
    slug: "como-trabajamos",
    titulo: "Cómo trabajamos",
    resumen: "De dónde salen los datos, qué hace la inteligencia artificial y qué no hacemos nunca.",
    secciones: [
      {
        titulo: "De dónde salen los datos",
        parrafos: [
          "Candidaturas y planes de gobierno: Plataforma Electoral del JNE, con corte del 31 de julio de 2026. Resultados: ONPE, con el 100% de las actas.",
          "Noticias de los candidatos de 2026: más de 20 medios peruanos y publicaciones en redes sociales, hasta diciembre de 2026. Titulares del día: los canales públicos de El Comercio, Correo, La República y Perú21. Siempre enlazamos la nota original.",
        ],
      },
      {
        titulo: "Cómo marcamos una promesa",
        parrafos: [
          "Cada propuesta del plan ganador empieza con la casilla vacía. Solo la marcamos como en marcha, cumplida o incumplida cuando hay una fuente pública que lo sustente, y la enlazamos ahí mismo.",
        ],
      },
      {
        titulo: "Qué hace la inteligencia artificial",
        parrafos: [
          "Resume las propuestas que encuentra el buscador y cita de cuál sale cada frase. También ordenó las noticias de 2026 según la etapa judicial de la que hablan.",
          "Lo que escribes en Preguntar se envía a un servicio de IA para redactar el resumen. No pongas ahí datos personales.",
          "La IA puede equivocarse. Esa clasificación describe la noticia, no a la persona, y no reemplaza la presunción de inocencia. Si vas a tomar una decisión, abre la fuente.",
        ],
      },
      {
        titulo: "Qué no hacemos",
        pasos: [
          "No recomendamos por quién votar ni calificamos a las personas.",
          "No recibimos dinero de partidos ni del Estado.",
          "No guardamos tu distrito ni lo que eliges en el versus a ciegas: eso se queda en tu teléfono.",
        ],
      },
    ],
    fuentes: [
      { texto: "Plataforma Electoral, JNE", url: "https://plataformahistorico.jne.gob.pe/" },
      { texto: "Resultados oficiales, ONPE", url: "https://resultadoelectoral.onpe.gob.pe" },
    ],
    revisada: "2026-12-14",
  },
];

export function guiaPorSlug(slug: string): Guia | undefined {
  return GUIAS.find((g) => g.slug === slug);
}
