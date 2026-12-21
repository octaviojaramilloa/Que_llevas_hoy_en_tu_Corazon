import { etiquetaEstado, type EstadoContenido } from "@/lib/estudiar/modelos";

/** Avisa que el contenido lo escribió una IA y falta que lo revise una persona. */
export function EtiquetaEstado({ estado }: { estado: EstadoContenido }) {
  const texto = etiquetaEstado(estado);
  if (!texto) return null;
  return (
    <span className="inline-block rounded-full bg-etiqueta px-3 py-1 text-[11.5px] font-bold whitespace-nowrap text-azul">
      {texto}
    </span>
  );
}
