"use client";

import { useSyncExternalStore } from "react";

const TEXTO =
  "Un momento con la Palabra: cuéntale a Dios lo que llevas hoy y encuentra un pasaje bíblico que te acompañe. ";

const sinSuscripcion = () => () => {};
const urlActual = () => window.location.origin + window.location.pathname;
const sinUrl = () => null;

/** Abre WhatsApp con un mensaje listo y el link de la página actual (sirve en local y en producción). */
export function BotonCompartir() {
  const url = useSyncExternalStore(sinSuscripcion, urlActual, sinUrl);
  const href = url ? `https://wa.me/?text=${encodeURIComponent(TEXTO + url)}` : "https://wa.me/";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center rounded-full bg-verde-fondo px-[18px] text-[13px] font-semibold text-verde hover:bg-verde-fondo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde"
    >
      <span aria-hidden="true">💬</span>&nbsp;Compartir por WhatsApp
    </a>
  );
}
