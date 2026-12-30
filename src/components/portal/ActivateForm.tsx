"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  activateInvite,
  type ActivateState,
} from "@/app/[lang]/portal/actions";
import { contactEmail } from "@/content/home";
import type { Locale } from "@/i18n/config";

const text = {
  es: {
    email: "Tu correo",
    submit: "Activar mi portal",
    sending: "Un momento…",
    errors: {
      email: "Revisa tu correo.",
      taken: `Ese correo ya está registrado con otra persona. Escríbenos a ${contactEmail}.`,
      invalid: "Este enlace no es válido. Pídenos uno nuevo por WhatsApp.",
      used: "Este enlace ya se activó con otro correo. Inicia sesión con ese correo.",
      generic: "No pudimos activarlo. Inténtalo de nuevo en un momento.",
    },
    signIn: "Ya tengo cuenta: iniciar sesión",
  },
  en: {
    email: "Your email",
    submit: "Activate my portal",
    sending: "One moment…",
    errors: {
      email: "Please check your email.",
      taken: `That email is already registered to someone else. Write to us at ${contactEmail}.`,
      invalid: "This link isn't valid. Ask us for a new one on WhatsApp.",
      used: "This link was already activated with another email. Please sign in with that email.",
      generic: "We couldn't activate it. Please try again in a moment.",
    },
    signIn: "I already have an account: sign in",
  },
};

export function ActivateForm({ lang, code }: { lang: Locale; code: string }) {
  const [state, action, pending] = useActionState<ActivateState, FormData>(
    activateInvite,
    {},
  );
  const t = text[lang];
  return (
    <form
      action={action}
      className="flex flex-col gap-4 rounded-card bg-lilac p-6 sm:p-8"
    >
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="code" value={code} />
      <label className="flex flex-col gap-1.5 text-sm font-bold text-purple">
        {t.email}
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          className="w-full rounded-xl border-2 border-border bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-purple"
        />
      </label>
      {state.error && (
        <p
          role="alert"
          className="rounded-xl bg-coral/20 px-4 py-3 text-sm font-bold text-purple"
        >
          {t.errors[state.error]}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer self-start rounded-full bg-purple px-8 py-3.5 font-bold text-white transition-colors hover:bg-purple-bright disabled:opacity-60"
      >
        {pending ? t.sending : t.submit}
      </button>
      <Link
        href={`/${lang}/portal/ingresar`}
        className="text-[15px] font-bold !text-purple underline underline-offset-4"
      >
        {t.signIn}
      </Link>
    </form>
  );
}
