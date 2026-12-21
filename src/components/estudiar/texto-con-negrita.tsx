import { Fragment } from "react";

/**
 * Muestra un texto donde **así** va en negrita. No interpreta HTML: el texto siempre se muestra
 * como texto, así que no hay forma de que se cuele código en la página.
 */
export function TextoConNegrita({ texto }: { texto: string }) {
  const partes = texto.split(/\*\*(.+?)\*\*/g);
  return partes.map((parte, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-texto">
        {parte}
      </strong>
    ) : (
      <Fragment key={i}>{parte}</Fragment>
    ),
  );
}
