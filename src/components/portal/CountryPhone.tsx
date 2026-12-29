"use client";

import { useEffect, useRef, useState } from "react";
import { countries, countryByName, dialCodes, splitPhone } from "@/content/countries";
import type { Locale } from "@/i18n/config";

const labelCls = "flex flex-col gap-1.5 text-sm font-bold text-purple";
const inputCls =
  "w-full rounded-xl border-2 border-border bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-purple";

const text = {
  country: { es: "País de residencia", en: "Country of residence" },
  choose: { es: "Elige un país…", en: "Choose a country…" },
  other: { es: "Otro", en: "Other" },
  phone: { es: "Teléfono o WhatsApp", en: "Phone or WhatsApp" },
  code: { es: "Código de país", en: "Country code" },
  number: { es: "Número", en: "Number" },
};

/**
 * País + teléfono con código de país. Envía `country` (nombre en español),
 * `phoneCode` («+502») y `phoneNumber`. Al elegir el país, el código se ajusta solo.
 */
export function CountryPhone({
  lang,
  country,
  phone,
  optionalHint,
}: {
  lang: Locale;
  country?: string | null;
  phone?: string | null;
  /** Texto pequeño junto a las etiquetas, p. ej. «(opcional)». */
  optionalHint?: string;
}) {
  const initial = splitPhone(phone);
  const known = countryByName(country);
  const [countryName, setCountryName] = useState(known?.es ?? (country ? "__other" : ""));
  const [dial, setDial] = useState(initial.dial || known?.dial || "");
  // Si el formulario se limpia (form.reset()), vuelve a los valores iniciales.
  const ref = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const onReset = () => {
      setCountryName(known?.es ?? (country ? "__other" : ""));
      setDial(initial.dial || known?.dial || "");
    };
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  });
  const hint = optionalHint ? <span className="text-[13px] font-normal text-purple-muted">{optionalHint}</span> : null;

  return (
    <>
      <label className={labelCls}>
        <span>
          {text.country[lang]} {hint}
        </span>
        <select
          ref={ref}
          name="country"
          value={countryName}
          onChange={(e) => {
            setCountryName(e.target.value);
            const c = countryByName(e.target.value);
            if (c) setDial(c.dial);
          }}
          className={inputCls}
        >
          <option value="">{text.choose[lang]}</option>
          {countries.map((c) => (
            <option key={c.iso} value={c.es}>
              {c[lang]}
            </option>
          ))}
          <option value="__other">{text.other[lang]}</option>
        </select>
      </label>
      <div className={labelCls}>
        <span>
          {text.phone[lang]} {hint}
        </span>
        <div className="flex gap-2">
          <select
            name="phoneCode"
            aria-label={text.code[lang]}
            value={dial}
            onChange={(e) => setDial(e.target.value)}
            className={`${inputCls} !w-[112px] shrink-0 !px-3`}
          >
            <option value="">+ …</option>
            {dialCodes.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <input
            name="phoneNumber"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            aria-label={text.number[lang]}
            defaultValue={initial.number}
            maxLength={30}
            placeholder={dial === "+502" ? "5555 1234" : dial === "+1" ? "555 555 1234" : ""}
            className={inputCls}
          />
        </div>
      </div>
    </>
  );
}
