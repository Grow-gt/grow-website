import type { ReactNode } from "react";
import { contactEmail } from "@/content/home";

/** Marco de las pantallas de ingreso: texto de la marca + el formulario de Clerk. */
export function AuthCard({
  title,
  body,
  help,
  children,
}: {
  title: string;
  body: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <div className="container-grow grid items-center gap-12 py-[clamp(48px,8vw,96px)] min-[900px]:grid-cols-[1fr_auto]">
      <div className="max-w-[46ch]">
        <p className="eyebrow mb-3.5 text-teal">Grow Together</p>
        <h1 className="h2-display text-purple">{title}</h1>
        <p className="mt-5 text-[19px] text-pretty text-purple-muted">{body}</p>
        {help && (
          <p className="mt-6 text-[15px] text-purple-muted">
            {help}{" "}
            <a href={`mailto:${contactEmail}`} className="font-bold !text-purple underline underline-offset-4">
              {contactEmail}
            </a>
          </p>
        )}
      </div>
      <div className="justify-self-center">{children}</div>
    </div>
  );
}
