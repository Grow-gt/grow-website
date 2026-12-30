"use client";

import { useActionState } from "react";
import { saveSurvey, type SurveyState } from "@/app/[lang]/portal/actions";
import { surveyOptions, surveyText as s } from "@/content/survey";
import type { Locale } from "@/i18n/config";
import { CountryPhone } from "./CountryPhone";

type Initial = {
  participation: string[];
  pillars: string[];
  referralName: string | null;
  referralContact: string | null;
  referralConsent: boolean;
  wantsContact: boolean | null;
  suggestions: string | null;
  recognitionConsent: boolean;
} | null;

const card = "rounded-card bg-lilac p-6 sm:p-7";
const qCls =
  "font-display text-[22px] leading-tight font-extrabold text-purple";
const hint = "mt-1 text-[14px] text-purple-muted";
const input =
  "w-full rounded-xl border-2 border-border bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-purple";
const chip =
  "flex cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-white px-4 py-3 text-[15px] font-bold text-purple has-[:checked]:border-purple has-[:checked]:bg-purple/5";
const box = "h-5 w-5 shrink-0 accent-[#46074F]";

type Profile = { name: string; country: string | null; phone: string | null };

export function SurveyForm({
  lang,
  initial,
  profile,
}: {
  lang: Locale;
  initial: Initial;
  profile: Profile;
}) {
  const [state, action, pending] = useActionState<SurveyState, FormData>(
    saveSurvey,
    {},
  );
  const t = (x: { es: string; en: string }) => x[lang];

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="lang" value={lang} />

      <fieldset className={`${card} grid gap-4 sm:grid-cols-2`}>
        <legend className="contents">
          <span className={`${qCls} block sm:col-span-2`}>{t(s.profile)}</span>
        </legend>
        <label className="flex flex-col gap-1.5 text-sm font-bold text-purple sm:col-span-2">
          {t(s.name)}
          <input
            name="name"
            required
            minLength={2}
            maxLength={160}
            autoComplete="name"
            defaultValue={profile.name}
            className={input}
          />
        </label>
        <CountryPhone
          lang={lang}
          country={profile.country}
          phone={profile.phone}
          optionalHint={t(s.optionalTag)}
        />
      </fieldset>

      <div className="mt-4">
        <p className="eyebrow text-teal">{t(s.questions)}</p>
        <p className={hint}>{t(s.questionsHint)}</p>
      </div>

      <fieldset className={card}>
        <legend className="contents">
          <span className={`${qCls} block`}>{t(s.q1)}</span>
        </legend>
        <p className={hint}>{t(s.many)}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {surveyOptions.participation.map((o) => (
            <label key={o.key} className={chip}>
              <input
                type="checkbox"
                name="participation"
                value={o.key}
                defaultChecked={initial?.participation.includes(o.key)}
                className={box}
              />
              {t(o.label)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={card}>
        <legend className="contents">
          <span className={`${qCls} block`}>{t(s.q2)}</span>
        </legend>
        <p className={hint}>{t(s.many)}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {surveyOptions.pillars.map((o) => (
            <label key={o.key} className={chip}>
              <input
                type="checkbox"
                name="pillars"
                value={o.key}
                defaultChecked={initial?.pillars.includes(o.key)}
                className={box}
              />
              {t(o.label)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={card}>
        <legend className="contents">
          <span className={`${qCls} block`}>{t(s.q3)}</span>
        </legend>
        <p className={hint}>{t(s.optional)}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-bold text-purple">
            {t(s.q3Name)}
            <input
              name="referralName"
              defaultValue={initial?.referralName ?? ""}
              maxLength={160}
              className={input}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-bold text-purple">
            {t(s.q3Contact)}
            <input
              name="referralContact"
              defaultValue={initial?.referralContact ?? ""}
              maxLength={160}
              className={input}
            />
          </label>
        </div>
        <label className="mt-3 flex items-center gap-3 text-[15px] font-bold text-purple">
          <input
            type="checkbox"
            name="referralConsent"
            defaultChecked={initial?.referralConsent}
            className={box}
          />
          {t(s.q3Consent)}
        </label>
      </fieldset>

      <fieldset className={card}>
        <legend className="contents">
          <span className={`${qCls} block`}>{t(s.q4)}</span>
        </legend>
        <div className="mt-4 flex gap-2">
          {(["yes", "no"] as const).map((v) => (
            <label key={v} className={`${chip} min-w-[110px]`}>
              <input
                type="radio"
                name="wantsContact"
                value={v}
                defaultChecked={initial?.wantsContact === (v === "yes")}
                className={box}
              />
              {t(v === "yes" ? s.yes : s.no)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={card}>
        <legend className="contents">
          <span className={`${qCls} block`}>{t(s.q5)}</span>
        </legend>
        <p className={hint}>{t(s.optional)}</p>
        <textarea
          name="suggestions"
          rows={3}
          maxLength={2000}
          defaultValue={initial?.suggestions ?? ""}
          className={`${input} mt-4`}
        />
      </fieldset>

      <label className="flex items-start gap-3 rounded-card border-2 border-border p-5 text-[15px] font-bold text-purple">
        <input
          type="checkbox"
          name="recognitionConsent"
          defaultChecked={initial?.recognitionConsent}
          className={`${box} mt-0.5`}
        />
        {t(s.recognition)}
      </label>

      {state.error && (
        <p
          role="alert"
          className="rounded-xl bg-coral/20 px-4 py-3 text-sm font-bold text-purple"
        >
          {t(
            state.error === "referralConsent"
              ? s.referralNeedsConsent
              : state.error === "name"
                ? s.nameError
                : s.error,
          )}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer self-start rounded-full bg-purple px-8 py-3.5 font-bold text-white transition-colors hover:bg-purple-bright disabled:opacity-60"
      >
        {pending ? t(s.sending) : t(initial ? s.update : s.submit)}
      </button>
    </form>
  );
}
