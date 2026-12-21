"use client";

import { Boton } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";

/** Si algo falla al mostrar una pantalla, la persona ve este mensaje en vez de una página en blanco. */
export default function ErrorPantalla({ retry }: { retry: () => void }) {
  return (
    <main>
      <Tarjeta className="text-center">
        <h1 className="mb-2 text-[18px] font-bold text-texto">Algo no salió bien</h1>
        <p className="mb-4 text-[14.5px] text-texto-medio">
          No pudimos mostrar esta página. Revisa tu conexión a internet e intenta de nuevo.
        </p>
        <Boton onClick={() => retry()}>Intentar de nuevo</Boton>
      </Tarjeta>
    </main>
  );
}
