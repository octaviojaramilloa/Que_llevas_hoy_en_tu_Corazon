import type { Bloque } from "@/lib/estudiar/modelos";
import { TextoConNegrita } from "./texto-con-negrita";

/** Pastillas para citas ("Gn 1,1") o temas cortos. */
export function Pastillas({ textos }: { textos: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {textos.map((t, i) => (
        <li
          key={`${i}-${t}`}
          className="rounded-full bg-etiqueta px-3 py-1 text-[13px] font-semibold text-azul"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

/** El contenido de una caja de la ficha: párrafos, notas y pastillas. */
export function Bloques({ bloques }: { bloques: readonly Bloque[] }) {
  return (
    <div className="space-y-2.5">
      {bloques.map((b, i) => {
        if (b.tipo === "etiquetas") return <Pastillas key={i} textos={b.etiquetas} />;
        return (
          <p
            key={i}
            className={
              b.tipo === "nota"
                ? "text-[14px] text-texto-suave"
                : "text-[15px] leading-relaxed text-texto-medio"
            }
          >
            <TextoConNegrita texto={b.texto} />
          </p>
        );
      })}
    </div>
  );
}
