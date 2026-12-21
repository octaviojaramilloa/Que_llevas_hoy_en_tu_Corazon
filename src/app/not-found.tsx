import Link from "next/link";
import { Tarjeta } from "@/components/tarjeta";

export default function NoEncontrada() {
  return (
    <main>
      <Tarjeta className="text-center">
        <h1 className="mb-2 text-[18px] font-bold text-texto">No encontramos esta página</h1>
        <p className="mb-4 text-[14.5px] text-texto-medio">
          Puede que el enlace esté incompleto o que la página ya no exista.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-azul px-6 text-[14.5px] font-semibold text-sobre-azul hover:bg-azul-oscuro"
        >
          Volver al inicio
        </Link>
      </Tarjeta>
    </main>
  );
}
