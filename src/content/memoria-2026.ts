// Memoria anual 2026 de Grow Together (informe para donantes, máx. ~10 páginas).
// Fuente de las cifras: Drive › GROW › Concepcion Pinula Dic 2026 ›
// Grow_Together_Finanzas_2026.xlsx y Grow_Together_Reporte_2026.pptx.
// Regalos ajustado a Q304.86 por indicación del equipo (resultado final: déficit de Q27.70).
// Montos en quetzales (GTQ) y dólares (USD) a Q7.45 por dólar (tipo de cambio neto
// de comisiones, definido por el equipo). Sin nombres de donantes ni de voluntarios:
// las donaciones se agrupan por tipo de donante (decisión de privacidad del equipo).

type L = { es: string; en: string };
const l = (es: string, en: string): L => ({ es, en });

export const memoria = {
  year: 2026,
  status: l("Informe final · diciembre de 2026", "Final report · December 2026"),
  exchangeRate: 7.45,

  cover: {
    title: l("Memoria anual 2026", "2026 Annual Report"),
    subtitle: l("Nuestro primer año creciendo juntos", "Our first year growing together"),
    photo: {
      src: "/informes/memoria-2026/portada.jpg",
      alt: l("Niñas, niños y mamás en la jornada de Concepción Pinula", "Children and moms at the Concepción Pinula outreach day"),
    },
  },

  message: {
    eyebrow: l("Mensaje del equipo", "A message from the team"),
    title: l("Ninguna comunidad crece sola.", "No community grows alone."),
    paragraphs: [
      l(
        "2026 fue el año en que Grow Together dejó de ser una idea y se convirtió en una comunidad de personas que quieren sumar. Abrimos nuestro sitio, lanzamos nuestras primeras campañas y, el 20 de diciembre, vivimos nuestra primera jornada comunitaria en Concepción Pinula.",
        "2026 was the year Grow Together stopped being an idea and became a community of people who want to help. We launched our website, started our first campaigns and, on December 20, held our first community outreach day in Concepción Pinula.",
      ),
      l(
        "Nada de esto habría sido posible sin ti. Este informe te cuenta qué hicimos, a quiénes llegamos y en qué se usó cada quetzal, porque informar a cada donante con evidencia es parte de nuestros estatutos.",
        "None of this would have been possible without you. This report tells you what we did, who we reached and how every quetzal was used, because reporting to every donor with evidence is part of our bylaws.",
      ),
    ],
    mission: l(
      "Reflejar el amor de Jesús a través del servicio y el acompañamiento integral a niños, jóvenes, familias y comunidades en situación de vulnerabilidad, fortaleciendo su fe, restaurando su esperanza y generando oportunidades de desarrollo espiritual, educativo, emocional, social y económico que les permitan vivir con dignidad y propósito.",
      "To reflect the love of Jesus through service and holistic accompaniment of children, young people, families and communities in vulnerable situations, strengthening their faith, restoring their hope and creating opportunities for spiritual, educational, emotional, social and economic development that allow them to live with dignity and purpose.",
    ),
    commitmentsTitle: l("Nuestros compromisos", "Our commitments"),
    commitments: [
      l("Controles administrativos, contables y financieros desde el primer día.", "Administrative, accounting and financial controls from day one."),
      l("Informar a cada donante en qué se invierte su donación, siempre con evidencia.", "Telling every donor how their donation is used, always with evidence."),
      l("Usar cada aporte para el fin con que fue entregado.", "Using every gift for the purpose it was given."),
      l("Somos un equipo de voluntarios. En 2026 no hubo gastos administrativos; si en el futuro reservamos una parte para sostener la organización, lo informaremos con claridad.", "We are a team of volunteers. There were no administrative costs in 2026; if we ever set aside a share to sustain the organization, we will report it clearly."),
    ],
    vision: l(
      "Ser una organización que inspire y promueva la transformación integral de vidas y comunidades, donde cada persona reconozca y desarrolle su potencial, construya un futuro digno, sostenible y lleno de esperanza, convirtiéndose en un agente de cambio para las futuras generaciones.",
      "To be an organization that inspires and promotes the holistic transformation of lives and communities, where each person recognizes and develops their potential and builds a dignified, sustainable and hope-filled future, becoming an agent of change for future generations.",
    ),
  },

  pillars: {
    eyebrow: l("Nuestros pilares", "Our pillars"),
    title: l("Crecer de forma integral", "Growing as a whole person"),
    verse: l(
      "«Y Jesús crecía en sabiduría y en estatura, y en gracia para con Dios y los hombres.»",
      "“And Jesus grew in wisdom and stature, and in favor with God and man.”",
    ),
    verseRef: l("Lucas 2:52", "Luke 2:52"),
    verseNote: l(
      "Representa el crecimiento integral desde cuatro dimensiones: intelectual, física, espiritual y social.",
      "It reflects holistic growth in four dimensions: intellectual, physical, spiritual and social.",
    ),
    inActivity: l("En la jornada", "At the outreach day"),
    items: [
      {
        title: l("Bienestar emocional", "Emotional well-being"),
        body: l("Fortalecer la autoestima, la identidad, la confianza y el sentido de propósito de cada persona.", "Strengthening each person's self-esteem, identity, confidence and sense of purpose."),
        activity: l("Juguetes, piñatas y un show de payaso: una tarde de alegría para cerca de 100 niñas y niños.", "Toys, piñatas and a clown show: an afternoon of joy for about 100 children."),
      },
      {
        title: l("Desarrollo educativo", "Education"),
        body: l("Generar oportunidades de aprendizaje que permitan romper los ciclos generacionales de pobreza.", "Creating learning opportunities that break generational cycles of poverty."),
        activity: l("25 bolsas de útiles escolares preparadas.", "25 school-supply bags prepared."),
      },
      {
        title: l("Vida digna y bienestar físico", "A dignified life and physical well-being"),
        body: l("Promover condiciones de vida saludables mediante el acceso a alimentación, agua segura y viviendas dignas.", "Promoting healthy living conditions through access to food, safe water and decent housing."),
        activity: l("25 bolsas de víveres preparadas para familias.", "25 food bags prepared for families."),
      },
      {
        title: l("Desarrollo económico sostenible", "Sustainable economic development"),
        body: l("Desarrollar capacidades y habilidades productivas que permitan a las familias alcanzar autonomía económica.", "Building productive skills and abilities that help families achieve economic independence."),
        activity: l("Lanzamos el fondo rotativo Mamás que emprenden; los primeros préstamos son un objetivo para 2027.", "We launched the Moms who start businesses revolving fund; the first loans are a goal for 2027."),
      },
      {
        title: l("Fortalecimiento familiar y comunitario", "Strong families and communities"),
        body: l("Construir comunidades unidas, solidarias y comprometidas con el bienestar de las futuras generaciones.", "Building united, caring communities committed to the well-being of future generations."),
        activity: l("12 voluntarios y unas 150 personas de la comunidad reunidas en una misma tarde.", "12 volunteers and about 150 community members together in one afternoon."),
      },
    ],
    essenceTitle: l("Nuestra esencia", "Our essence"),
    essence: l(
      "No buscamos únicamente suplir necesidades, sino sembrar esperanza. No queremos solamente entregar recursos, sino acompañar procesos de transformación. Creemos que cada persona ha sido creada por Dios con valor, dignidad, talentos y un propósito.",
      "We don't only seek to meet needs, but to sow hope. We don't only want to hand out resources, but to walk alongside processes of transformation. We believe every person has been created by God with worth, dignity, talents and a purpose.",
    ),
    tagline: l("Grow Together — Creciendo juntos en fe, esperanza y propósito.", "Grow Together — Growing together in faith, hope and purpose."),
  },

  why: {
    eyebrow: l("La comunidad", "The community"),
    title: l("¿Por qué Concepción Pinula?", "Why Concepción Pinula?"),
    paragraphs: [
      l(
        "Concepción Pinula es una aldea de San José Pinula, a pocos kilómetros de la Ciudad de Guatemala. Según el Censo 2018 viven ahí 2,606 personas, y más de un tercio (943) son niñas y niños menores de 15 años.",
        "Concepción Pinula is a village (aldea) in San José Pinula, a few kilometers from Guatemala City. According to the 2018 Census, 2,606 people live there, and more than a third (943) are children under 15.",
      ),
      l(
        "El promedio del municipio esconde la realidad de la aldea: solo 1 de cada 10 hogares tiene agua entubada dentro de la vivienda (frente a 77 % en el municipio), y 28 % depende de un nacimiento o manantial. La alfabetización es de 83 %, diez puntos por debajo del municipio.",
        "The municipal average hides what the village lives: only 1 in 10 households has piped water inside the home (versus 77% in the municipality), and 28% rely on a spring. Literacy is 83%, ten points below the municipal rate.",
      ),
      l(
        "La elegimos principalmente por la necesidad que vimos y por las familias que nos abrieron la puerta. Desde esta primera experiencia queremos seguir conectando con comunidades que necesitan apoyo.",
        "We chose it mainly because of the need we saw and the families who opened their doors to us. Building on this first experience, we want to keep connecting with communities that need support.",
      ),
    ],
    photo: {
      src: "/informes/memoria-2026/aldea.jpg",
      alt: l("Letrero de bienvenida a la Aldea Concepción Pinula", "Welcome sign of Aldea Concepción Pinula"),
    },
    wide: {
      src: "/informes/memoria-2026/cancha.jpg",
      alt: l("Niñas, niños y familias reunidos en la cancha techada de la aldea durante la jornada", "Children and families gathered at the village's covered court during the outreach day"),
    },
    facts: [
      { value: "2,606", label: l("habitantes en la aldea", "people live in the village") },
      { value: "36 %", label: l("son menores de 15 años", "are under 15") },
      { value: "10 %", label: l("de hogares con agua entubada en casa", "of homes have piped water inside") },
    ],
    sources: l(
      "Fuentes: INE, Censo Nacional de Población y Vivienda 2018 (lugar poblado 103019; cuadros A1, A11 y B2). Porcentajes calculados por Grow Together a partir de los conteos del INE. Como referencia, SEGEPLAN (Mapa de Pobreza 2023) estima 28 % de pobreza para todo el municipio de San José Pinula; no publica datos por aldea.",
      "Sources: INE, 2018 National Population and Housing Census (locality 103019; tables A1, A11 and B2). Percentages calculated by Grow Together from INE counts. For reference, SEGEPLAN (2023 Poverty Map) estimates 28% poverty for the whole municipality of San José Pinula; it does not publish village-level data.",
    ),
  },

  numbers: {
    eyebrow: l("2026 en cifras", "2026 in numbers"),
    title: l("Lo que hicimos posible juntos", "What we made possible together"),
    note: l(
      "Asistencia estimada por el equipo a partir de observación y fotografías.",
      "Attendance estimated by the team from observation and photos.",
    ),
    items: [
      { value: "150", label: l("personas alcanzadas en nuestra primera jornada", "people reached at our first outreach day") },
      { value: "100", label: l("niñas, niños y adolescentes", "children and adolescents") },
      { value: "112", label: l("juguetes entregados", "toys handed out") },
      { value: "12", label: l("voluntarios en la jornada", "volunteers at the outreach day") },
      { value: "7", label: l("donantes que hicieron posible la jornada", "donors who made the day possible") },
      { value: "95 %", label: l("de los gastos fue directo a la jornada", "of spending went directly to the outreach day") },
    ],
  },

  activity: {
    eyebrow: l("Actividad destacada", "Featured activity"),
    title: l("Navidad en Concepción Pinula", "Christmas in Concepción Pinula"),
    meta: l("20 de diciembre de 2026 · Primera jornada comunitaria", "December 20, 2026 · First community outreach day"),
    paragraphs: [
      l(
        "Nuestra primera jornada comunitaria reunió a unas 150 personas: cerca de 100 niñas, niños y adolescentes, y 50 personas adultas. Fue una tarde para compartir alegría, esperanza y el amor de Dios con las familias de la comunidad.",
        "Our first community outreach day brought together about 150 people: around 100 children and adolescents and 50 adults. It was an afternoon to share joy, hope and God's love with the community's families.",
      ),
      l(
        "Hubo juguetes para cada niña y niño, piñatas, dulces, 176 productos de refacción y un show de payaso. Preparamos además bolsas de víveres para familias y bolsas de útiles escolares para que más niñas y niños empiecen el ciclo escolar con lo necesario.",
        "There were toys for every child, piñatas, sweets, 176 snack items and a clown show. We also prepared food bags for families and school-supply bags so more children can start the school year with what they need.",
      ),
    ],
    details: [
      { value: "17", label: l("peluches", "plush toys") },
      { value: "12", label: l("rompecabezas", "puzzles") },
      { value: "48", label: l("pelotas", "balls") },
      { value: "35", label: l("juguetes usados en buen estado", "gently used toys") },
      { value: "25", label: l("bolsas de víveres preparadas", "food bags prepared") },
      { value: "25", label: l("bolsas de útiles preparadas", "school-supply bags prepared") },
    ],
    photo: {
      src: "/informes/memoria-2026/utiles.jpg",
      alt: l("Familias junto a la mesa de bolsas de útiles escolares", "Families next to the table of school-supply bags"),
    },
    team: {
      src: "/informes/memoria-2026/voluntarios.jpg",
      alt: l("Los voluntarios de Grow Together en la jornada", "Grow Together volunteers at the outreach day"),
      caption: l(
        "12 voluntarios hicieron posible la jornada: organización, compras, logística, refacción, fotografía y animación.",
        "12 volunteers made the day possible: planning, shopping, logistics, snacks, photography and entertainment.",
      ),
    },
    gallery: [
      { src: "/informes/memoria-2026/pinata.jpg", alt: l("Piñata con el payaso", "Piñata with the clown") },
      { src: "/informes/memoria-2026/bolsas.jpg", alt: l("Bolsas listas para entregar", "Bags ready to hand out") },
      { src: "/informes/memoria-2026/viveres.jpg", alt: l("Mamás con sus bolsas de víveres", "Moms with their food bags") },
    ],
  },

  finance: {
    eyebrow: l("Informe financiero", "Financial report"),
    title: l("Estado de ingresos y egresos 2026", "2026 statement of income and expenses"),
    intro: l(
      "Montos en quetzales y en dólares, convertidos a Q7.45 por dólar (tipo de cambio neto de comisiones). Las donaciones desde Estados Unidos se recibieron en dólares por PayPal; el resto, en quetzales.",
      "Amounts in quetzales and U.S. dollars, converted at Q7.45 per dollar (exchange rate net of fees). Donations from the United States were received in dollars through PayPal; the rest in quetzales.",
    ),
    /** Cada ingreso en su moneda original; la otra columna se calcula con exchangeRate. */
    income: [
      { label: l("Donaciones de personas en Guatemala", "Donations from individuals in Guatemala"), gtq: 1510 },
      { label: l("Donaciones de empresas", "Donations from companies"), gtq: 2000 },
      { label: l("Donaciones de personas en Estados Unidos (vía PayPal)", "Donations from individuals in the United States (via PayPal)"), usd: 344 },
    ] as { label: L; gtq?: number; usd?: number }[],
    expenses: [
      { label: l("Útiles escolares", "School supplies"), amount: 3775, program: true },
      { label: l("Bolsas de víveres", "Food bags"), amount: 1460.64, program: true },
      { label: l("Regalos", "Gifts"), amount: 304.86, program: true },
      { label: l("Dulces", "Sweets"), amount: 135, program: true },
      { label: l("Piñatas", "Piñatas"), amount: 125, program: true },
      { label: l("Combustible", "Fuel"), amount: 200, program: false },
      { label: l("Apoyo logístico comunitario", "Community logistics support"), amount: 100, program: false },
    ],
    photo: {
      src: "/informes/memoria-2026/alegria.jpg",
      alt: l("Niñas y niños levantan la mano junto al payaso durante la jornada", "Children raise their hands with the clown during the outreach day"),
    },
    labels: {
      income: l("Ingresos", "Income"),
      totalIncome: l("Total de ingresos", "Total income"),
      concept: l("Concepto", "Item"),
      expenses: l("Egresos", "Expenses"),
      totalExpenses: l("Total de egresos", "Total expenses"),
      result: l("Resultado del período (déficit)", "Result for the period (deficit)"),
      programs: l("Programas (directo a la jornada)", "Programs (directly to the outreach day)"),
      logistics: l("Logística", "Logistics"),
      admin: l("Administración", "Administration"),
      adminNote: l("Q0 en 2026: el equipo trabaja como voluntario.", "Q0 in 2026: the team works as volunteers."),
      breakdown: l("¿En qué se usó cada quetzal?", "How was every quetzal used?"),
    },
  },

  inKind: {
    eyebrow: l("Aportes en especie", "In-kind gifts"),
    title: l("Más que dinero", "More than money"),
    intro: l(
      "Nuestros voluntarios aportaron productos y servicios. Son valores informados o de reposición: no son ingresos en efectivo y no se suman al estado de ingresos y egresos.",
      "Our volunteers gave products and services. These are reported or replacement values: they are not cash income and are not added to the statement of income and expenses.",
    ),
    items: [
      { label: l("Fotografía y video de la jornada", "Photography and video of the day"), amount: 600 },
      { label: l("Show de payaso", "Clown show"), amount: 600 },
      { label: l("Refacción: 60 galletas y 56 jugos", "Snacks: 60 cookies and 56 juices"), amount: 206.09 },
      { label: l("Piñatas y 60 boquitas", "Piñatas and 60 snack bags"), amount: 180 },
      { label: l("48 pelotas", "48 balls"), amount: 144 },
      { label: l("Combustible de los voluntarios (estimado)", "Volunteers' fuel (estimated)"), amount: 150 },
    ],
    photo: {
      src: "/informes/memoria-2026/refaccion.jpg",
      alt: l("Voluntarias preparan la mesa de refacción", "Volunteers set up the snack table"),
    },
    note: l(
      "* No asignamos valor al mobiliario que nos prestaron ni a los juguetes donados, porque algunos eran usados.",
      "* We did not assign a value to the furniture lent to us or to the donated toys, because some of them were used.",
    ),
    labels: {
      total: l("Total valorado en especie", "Total in-kind value"),
      economic: l("Valor económico total de la jornada", "Total economic value of the outreach day"),
      economicNote: l(
        "Egresos en efectivo + aportes en especie.*",
        "Cash expenses + in-kind gifts.*",
      ),
    },
  },

  thanks: {
    title: l("Gracias por crecer con nosotros.", "Thank you for growing with us."),
    body: l(
      "Esto es solo el comienzo. Seguiremos contándote, con evidencia, cada paso.",
      "This is just the beginning. We'll keep telling you, with evidence, every step of the way.",
    ),
    goalsTitle: l("Nuestros objetivos para 2027", "Our goals for 2027"),
    goals: [
      l("Conocer y conectar con nuevas comunidades que necesiten apoyo.", "Meet and connect with new communities that need support."),
      l("Realizar una campaña para comprar mochilas a inicios de febrero.", "Run a campaign to buy backpacks in early February."),
      l("Dar los primeros préstamos del fondo para mamás que emprenden.", "Make the first loans from the fund for moms who start businesses."),
      l("Que cada voluntario nos ayude a sumar más voluntarios.", "Have every volunteer help us bring in more volunteers."),
    ],
    contact: l("info@growgt.org · WhatsApp +502 4804 0432 · growgt.org", "info@growgt.org · WhatsApp +502 4804 0432 · growgt.org"),
  },
} as const;

export type Memoria = typeof memoria;
