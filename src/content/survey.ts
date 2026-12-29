// Encuesta de bienvenida del portal de donantes (5 preguntas + permiso).
// Las claves (`key`) se guardan en la base de datos: no cambiarlas; los textos sí.

type L = { es: string; en: string };
const l = (es: string, en: string): L => ({ es, en });

export const surveyOptions = {
  participation: [
    { key: "once", label: l("Donar una vez", "Give once") },
    { key: "monthly", label: l("Donar cada mes", "Give monthly") },
    { key: "volunteer", label: l("Ser voluntario", "Volunteer") },
    { key: "professional", label: l("Aportar con mi profesión", "Contribute my professional skills") },
    { key: "connect", label: l("Conectar a mi empresa o iglesia", "Connect my company or church") },
  ],
  pillars: [
    { key: "emotional", label: l("Bienestar emocional", "Emotional well-being") },
    { key: "education", label: l("Desarrollo educativo", "Education") },
    { key: "dignified", label: l("Vida digna y bienestar físico", "A dignified life and physical well-being") },
    { key: "economic", label: l("Desarrollo económico sostenible", "Sustainable economic development") },
    { key: "community", label: l("Fortalecimiento familiar y comunitario", "Strong families and communities") },
  ],
} as const;

export const participationKeys = surveyOptions.participation.map((o) => o.key) as string[];
export const pillarKeys = surveyOptions.pillars.map((o) => o.key) as string[];

/** Texto de una clave guardada (para el panel). */
export function optionLabel(group: keyof typeof surveyOptions, key: string, lang: "es" | "en" = "es") {
  return surveyOptions[group].find((o) => o.key === key)?.label[lang] ?? key;
}

export const surveyText = {
  eyebrow: l("Bienvenida", "Welcome"),
  title: l("Cuéntanos un poco de ti.", "Tell us a little about yourself."),
  intro: l(
    "Antes de ver tu portal, completa tu perfil y responde 5 preguntas rápidas. Toma unos 2 minutos y solo te lo pedimos una vez.",
    "Before you see your portal, please complete your profile and answer 5 quick questions. It takes about 2 minutes and we only ask once.",
  ),
  langHint: l(
    "¿Prefieres el portal en inglés? Usa el botón EN de arriba.",
    "Prefer the portal in Spanish? Use the ES button at the top.",
  ),
  profile: l("Tu perfil", "Your profile"),
  name: l("Nombre completo", "Full name"),
  nameError: l("Escribe tu nombre para continuar.", "Please enter your name to continue."),
  questions: l("5 preguntas", "5 questions"),
  questionsHint: l("Puedes dejar en blanco las que prefieras.", "Feel free to leave any of them blank."),
  optionalTag: l("(opcional)", "(optional)"),
  q1: l("1. ¿Cómo te gustaría participar?", "1. How would you like to take part?"),
  q2: l("2. ¿Qué pilares te mueven más?", "2. Which of our pillars move you most?"),
  many: l("Puedes marcar varias.", "You can choose more than one."),
  q3: l("3. ¿Conoces a alguien que quiera ser voluntario o donar?", "3. Do you know someone who would like to volunteer or give?"),
  q3Optional: l("Opcional", "Optional"),
  q3Name: l("Nombre", "Name"),
  q3Contact: l("Correo o WhatsApp", "Email or WhatsApp"),
  q3Consent: l("Esta persona aceptó que la contactemos.", "This person agreed to be contacted."),
  q4: l(
    "4. ¿Te gustaría que te contactemos para invitarte a próximas actividades?",
    "4. Would you like us to contact you about upcoming activities?",
  ),
  yes: l("Sí", "Yes"),
  no: l("No", "No"),
  q5: l("5. ¿Tienes alguna sugerencia para nosotros?", "5. Do you have any suggestions for us?"),
  recognition: l(
    "Acepto aparecer con mi nombre (sin montos) en los agradecimientos de futuros informes.",
    "I agree to be named (without amounts) in the thank-you section of future reports.",
  ),
  submit: l("Guardar y entrar a mi portal", "Save and go to my portal"),
  update: l("Guardar cambios", "Save changes"),
  sending: l("Guardando…", "Saving…"),
  referralNeedsConsent: l(
    "Si nos compartes los datos de otra persona, confirma que aceptó que la contactemos.",
    "If you share someone else's details, please confirm they agreed to be contacted.",
  ),
  error: l("No pudimos guardar tus respuestas. Inténtalo de nuevo.", "We couldn't save your answers. Please try again."),
};
