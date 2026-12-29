// Aviso de privacidad de Grow Together (ES/EN). Base: GROW_website_copy.md,
// ampliado para el portal de donantes (inicio de sesión, donaciones y encuesta).
// Al cambiar el contenido, actualizar `updated`.

type L = { es: string; en: string };
const l = (es: string, en: string): L => ({ es, en });

export const privacy = {
  meta: {
    title: l("Aviso de privacidad · Grow Together", "Privacy notice · Grow Together"),
    description: l(
      "Qué datos recopila Grow Together, para qué los usamos y cómo puedes pedir que los actualicemos o eliminemos.",
      "What data Grow Together collects, how we use it and how you can ask us to update or delete it.",
    ),
  },
  eyebrow: l("Aviso de privacidad", "Privacy notice"),
  title: l("Cuidamos tus datos como cuidamos a las personas.", "We care for your data the way we care for people."),
  updated: l("Última actualización: 29 de diciembre de 2026", "Last updated: December 29, 2026"),
  intro: l(
    "En Grow Together recopilamos solo los datos que necesitamos para responderte, administrar las donaciones con transparencia e informarte sobre nuestro trabajo. No vendemos ni compartimos tus datos con terceros con fines comerciales.",
    "At Grow Together we only collect the data we need to reply to you, manage donations transparently and keep you informed about our work. We do not sell or share your data with third parties for commercial purposes.",
  ),
  sections: [
    {
      title: l("Qué datos recopilamos", "What data we collect"),
      items: [
        l(
          "Formularios y mensajes: nombre, correo, teléfono o WhatsApp, país y el mensaje que nos envías.",
          "Forms and messages: name, email, phone or WhatsApp, country and the message you send us.",
        ),
        l(
          "Donantes: nombre, correo, país, idioma preferido, teléfono (opcional) y el registro de cada donación (monto, moneda, fecha, método y destino).",
          "Donors: name, email, country, preferred language, phone (optional) and a record of each donation (amount, currency, date, method and purpose).",
        ),
        l(
          "Portal de donantes: tu correo para iniciar sesión con un código. No usamos contraseñas.",
          "Donor portal: your email to sign in with a code. We do not use passwords.",
        ),
        l(
          "Encuesta de bienvenida: tus respuestas sobre cómo quieres participar, tus intereses y sugerencias. Todas las preguntas son opcionales.",
          "Welcome survey: your answers about how you'd like to take part, your interests and suggestions. Every question is optional.",
        ),
        l(
          "Personas referidas: si nos compartes los datos de alguien que quiere ser voluntario o donar, solo los guardamos si confirmas que esa persona aceptó que la contactemos.",
          "Referrals: if you share the details of someone who wants to volunteer or give, we only keep them if you confirm that person agreed to be contacted.",
        ),
      ],
    },
    {
      title: l("Para qué los usamos", "How we use it"),
      items: [
        l("Responder tus mensajes y mantenerte informado sobre Grow Together.", "To reply to your messages and keep you informed about Grow Together."),
        l(
          "Registrar tus donaciones y enviarte los informes de las actividades que hiciste posibles.",
          "To record your donations and send you reports on the activities you made possible.",
        ),
        l("Invitarte a participar según los intereses que nos compartas.", "To invite you to take part based on the interests you share with us."),
        l("Cumplir con nuestros controles administrativos, contables y financieros.", "To meet our administrative, accounting and financial controls."),
      ],
    },
    {
      title: l("Tu nombre en nuestros informes", "Your name in our reports"),
      items: [
        l(
          "En nuestros informes no publicamos los nombres de donantes ni sus montos. Solo te mencionamos en los agradecimientos si nos das tu permiso, y nunca con montos.",
          "Our reports do not publish donor names or amounts. We only mention you in the thank-you section if you give us permission, and never with amounts.",
        ),
        l(
          "Cada donante ve en su portal únicamente sus propias donaciones.",
          "Each donor sees only their own donations in their portal.",
        ),
      ],
    },
    {
      title: l("Quién nos ayuda a guardarlos", "Who helps us store it"),
      items: [
        l(
          "Usamos proveedores de tecnología para alojar el sitio (Vercel), iniciar sesión de forma segura (Clerk), guardar la información del portal (Neon) y enviar correos. Solo procesan los datos para prestarnos ese servicio.",
          "We use technology providers to host the site (Vercel), handle secure sign-in (Clerk), store the portal's information (Neon) and send emails. They only process data to provide that service to us.",
        ),
        l(
          "Solo el equipo autorizado de Grow Together puede ver el panel con la información de donantes.",
          "Only Grow Together's authorized team can access the panel with donor information.",
        ),
      ],
    },
    {
      title: l("Cookies", "Cookies"),
      items: [
        l(
          "Usamos solo las cookies necesarias: una para recordar tu idioma y las de inicio de sesión del portal de donantes. No usamos cookies de publicidad.",
          "We only use necessary cookies: one to remember your language and the sign-in cookies for the donor portal. We do not use advertising cookies.",
        ),
      ],
    },
    {
      title: l("Fotos e historias", "Photos and stories"),
      items: [
        l(
          "No publicamos fotos ni historias de personas sin su consentimiento y, en el caso de menores de edad, sin el consentimiento de su madre, padre o responsable.",
          "We never publish photos or stories of people without their consent, and for minors, without the consent of their parent or guardian.",
        ),
      ],
    },
    {
      title: l("Tus derechos", "Your rights"),
      items: [
        l(
          "Puedes pedir en cualquier momento que actualicemos o eliminemos tu información, o que dejemos de contactarte, escribiendo a info@growgt.org.",
          "You can ask us at any time to update or delete your information, or to stop contacting you, by writing to info@growgt.org.",
        ),
        l(
          "Guardamos el registro de donaciones mientras sea necesario para nuestra rendición de cuentas y controles contables.",
          "We keep donation records for as long as needed for our accountability and accounting controls.",
        ),
      ],
    },
  ],
  contact: l(
    "¿Preguntas sobre este aviso? Escríbenos a info@growgt.org.",
    "Questions about this notice? Write to us at info@growgt.org.",
  ),
};
