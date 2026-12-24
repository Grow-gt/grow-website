// Memoria anual 2026 de Grow Together (informe para donantes, máx. ~10 páginas).
// Fuente de las cifras: Drive › GROW › Concepcion Pinula Dic 2026 ›
// Grow_Together_Finanzas_2026.xlsx y Grow_Together_Reporte_2026.pptx (preliminar).
// Montos en quetzales (GTQ). Los dólares de PayPal se convierten a Q7.65 (estimado).
// Las donaciones monetarias se agrupan por tipo de donante, sin nombres ni montos
// individuales (privacidad); los aportes en especie sí nombran a quien los dio.

type L = { es: string; en: string };
const l = (es: string, en: string): L => ({ es, en });

export const memoria = {
  year: 2026,
  status: l("Informe preliminar · cifras al 24 de diciembre de 2026", "Preliminary report · figures as of December 24, 2026"),
  exchangeRate: 7.65,

  cover: {
    title: l("Memoria anual 2026", "2026 Annual Report"),
    subtitle: l("Nuestro primer año creciendo juntos", "Our first year growing together"),
    photo: { src: "/photos/hero.jpg", alt: l("Equipo y vecinos en una milpa", "Team and neighbors in a cornfield") },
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
      "Crear e impulsar oportunidades para personas, familias y comunidades vulnerables de Guatemala, acompañando su desarrollo integral desde lo que cada comunidad ya es, de la mano de aliados que quieren sumar.",
      "To create and expand opportunities for vulnerable people, families and communities in Guatemala, walking alongside their holistic development from who each community already is, together with partners who want to help.",
    ),
    vision: l(
      "Comunidades guatemaltecas que crecen con sus propias fuerzas, conectadas con una red de personas e instituciones que las acompañan.",
      "Guatemalan communities that grow on their own strength, connected to a network of people and institutions that walk with them.",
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
      { value: "176", label: l("productos de refacción compartidos", "snack items shared") },
      { value: "12", label: l("donantes y aliados que sumaron", "donors and partners who joined in") },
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
        "Hubo juguetes para cada niña y niño, piñatas, dulces, refacción y un show de payaso. Preparamos además bolsas de víveres para familias y bolsas de útiles escolares para que más niñas y niños empiecen el ciclo escolar de enero con lo necesario.",
        "There were toys for every child, piñatas, sweets, snacks and a clown show. We also prepared food bags for families and school-supply bags so more children can start the January school year with what they need.",
      ),
    ],
    details: [
      { value: "17", label: l("peluches", "plush toys") },
      { value: "12", label: l("rompecabezas", "puzzles") },
      { value: "48", label: l("pelotas", "balls") },
      { value: "35", label: l("juguetes usados en buen estado", "gently used toys") },
      { value: "25", label: l("bolsas de víveres (meta)", "food bags (goal)") },
      { value: "25", label: l("bolsas de útiles (meta)", "school-supply bags (goal)") },
    ],
    pending: l(
      "Las entregas de víveres y útiles se confirmarán en la versión final de este informe.",
      "Food and school-supply deliveries will be confirmed in the final version of this report.",
    ),
  },

  programs: {
    eyebrow: l("Programas y campañas", "Programs and campaigns"),
    title: l("Lo que empezamos en 2026", "What we started in 2026"),
    items: [
      {
        title: l("Campaña navideña", "Christmas campaign"),
        body: l(
          "Bolsas de útiles escolares para niñas y niños de primaria y regalos de Navidad para niñas y niños de 2 a 10 años. Su primera entrega fue la jornada de Concepción Pinula.",
          "School-supply bags for elementary school children and Christmas gifts for children ages 2 to 10. Its first delivery was the Concepción Pinula outreach day.",
        ),
      },
      {
        title: l("Mamás que emprenden", "Moms who start businesses"),
        body: l(
          "Lanzamos un fondo rotativo para mamás solteras que quieren emprender: cada préstamo que se devuelve vuelve a prestarse a otra mamá.",
          "We launched a revolving fund for single mothers who want to start a business: every loan that is repaid is lent again to another mom.",
        ),
      },
      {
        title: l("Portal de donantes", "Donor portal"),
        body: l(
          "Creamos este portal para que cada donante vea sus aportes y los informes de las actividades que hizo posibles.",
          "We built this portal so every donor can see their gifts and the reports of the activities they made possible.",
        ),
      },
    ],
  },

  finance: {
    eyebrow: l("Informe financiero", "Financial report"),
    title: l("Estado de ingresos y egresos 2026", "2026 statement of income and expenses"),
    intro: l(
      "Montos en quetzales. Los dólares recibidos por PayPal siguen en esa cuenta y se convierten a Q7.65 por dólar (estimado); el monto final se ajustará al retirarlos.",
      "Amounts in quetzales. Dollars received through PayPal remain in that account and are converted at Q7.65 per dollar (estimated); the final amount will be adjusted when withdrawn.",
    ),
    income: [
      { label: l("Donaciones de personas en Guatemala", "Donations from individuals in Guatemala"), amount: 1510 },
      { label: l("Donaciones de empresas", "Donations from companies"), amount: 2000 },
      { label: l("Donaciones desde EE. UU. vía PayPal (USD 344)", "Donations from the U.S. via PayPal (USD 344)"), amount: 2631.6 },
    ],
    reserve: { label: l("Reserva para comisiones de retiro y cambio (5 %)", "Reserve for withdrawal and exchange fees (5%)"), amount: 131.58 },
    expenses: [
      { label: l("Útiles escolares", "School supplies"), amount: 3775, program: true },
      { label: l("Bolsas de víveres", "Food bags"), amount: 1460.64, program: true },
      { label: l("Regalos", "Gifts"), amount: 249.46, program: true },
      { label: l("Dulces", "Sweets"), amount: 135, program: true },
      { label: l("Piñatas", "Piñatas"), amount: 125, program: true },
      { label: l("Combustible", "Fuel"), amount: 200, program: false },
      { label: l("Apoyo logístico comunitario", "Community logistics support"), amount: 100, program: false },
    ],
    labels: {
      income: l("Ingresos", "Income"),
      grossIncome: l("Ingresos brutos", "Gross income"),
      netIncome: l("Ingresos netos", "Net income"),
      expenses: l("Egresos", "Expenses"),
      totalExpenses: l("Total de egresos", "Total expenses"),
      result: l("Resultado del período", "Result for the period"),
      programs: l("Programas (directo a la jornada)", "Programs (directly to the outreach day)"),
      logistics: l("Logística", "Logistics"),
      admin: l("Administración", "Administration"),
      adminNote: l("Q0: el equipo trabaja como voluntario.", "Q0: the team works as volunteers."),
      breakdown: l("¿En qué se usó cada quetzal?", "How was every quetzal used?"),
    },
  },

  inKind: {
    eyebrow: l("Aportes en especie", "In-kind gifts"),
    title: l("Más que dinero", "More than money"),
    intro: l(
      "Personas y negocios aportaron productos y servicios. Son valores informados o de reposición: no son ingresos en efectivo y no se suman al estado de resultados.",
      "People and businesses gave products and services. These are reported or replacement values: they are not cash income and are not added to the income statement.",
    ),
    items: [
      { label: l("Fotografía y video", "Photography and video"), amount: 600 },
      { label: l("Fabio y Andrea · show de payaso", "Fabio and Andrea · clown show"), amount: 600 },
      { label: l("Jenny Flores · 60 Chiky y 56 jugos Kern's", "Jenny Flores · 60 Chiky cookies and 56 Kern's juices"), amount: 206.09 },
      { label: l("Oty · piñatas y 60 Ricitos", "Oty · piñatas and 60 Ricitos"), amount: 180 },
      { label: l("Doña Chayito · 48 pelotas", "Doña Chayito · 48 balls"), amount: 144 },
    ],
    labels: {
      total: l("Total valorado en especie", "Total in-kind value"),
      economic: l("Valor económico total de la jornada", "Total economic value of the outreach day"),
      economicNote: l(
        "Egresos en efectivo + aportes en especie. No incluye otros juguetes donados aún sin valorar.",
        "Cash expenses + in-kind gifts. Does not include other donated toys not yet valued.",
      ),
    },
  },

  closing: {
    eyebrow: l("Posición al cierre y transparencia", "Year-end position and transparency"),
    title: l("Cuentas claras", "Clear accounts"),
    position: [
      { label: l("Saldo en PayPal por retirar", "PayPal balance to withdraw"), value: l("USD 344 (≈ Q2,631.60)", "USD 344 (≈ Q2,631.60)") },
      { label: l("Reembolso pendiente por combustible adelantado", "Pending reimbursement for fuel advanced"), value: l("Q200.00", "Q200.00") },
      { label: l("Resultado del período", "Result for the period"), value: l("−Q35.08", "−Q35.08") },
    ],
    pendingTitle: l("Pendientes para la versión final", "Pending for the final version"),
    pending: [
      l("Confirmar la entrega de las 25 bolsas de víveres y las 25 de útiles.", "Confirm delivery of the 25 food bags and 25 school-supply bags."),
      l("Retirar el saldo de PayPal y ajustar el tipo de cambio y la comisión reales.", "Withdraw the PayPal balance and apply the actual exchange rate and fee."),
      l("Valorar los juguetes donados sin duplicar los comprados.", "Value the donated toys without double-counting purchased ones."),
      l("Confirmar un aporte en efectivo y pagar el reembolso de combustible.", "Confirm one cash gift and pay the fuel reimbursement."),
    ],
    commitments: [
      l("Controles administrativos, contables y financieros desde el primer día.", "Administrative, accounting and financial controls from day one."),
      l("Informar a cada donante en qué se invierte su donación, siempre con evidencia.", "Telling every donor how their donation is used, always with evidence."),
      l("Usar cada aporte para el fin con que fue entregado.", "Using every gift for the purpose it was given."),
    ],
  },

  thanks: {
    title: l("Gracias por crecer con nosotros.", "Thank you for growing with us."),
    body: l(
      "En 2027 queremos volver a las comunidades, entregar más bolsas de útiles antes del ciclo escolar y dar los primeros préstamos del fondo para mamás que emprenden. Seguiremos contándote, con evidencia, cada paso.",
      "In 2027 we want to return to the communities, deliver more school-supply bags before the school year and make the first loans from the fund for moms who start businesses. We'll keep telling you, with evidence, every step of the way.",
    ),
    contact: l("info@growgt.org · WhatsApp +502 4804 0432 · growgt.org", "info@growgt.org · WhatsApp +502 4804 0432 · growgt.org"),
  },
} as const;

export type Memoria = typeof memoria;
