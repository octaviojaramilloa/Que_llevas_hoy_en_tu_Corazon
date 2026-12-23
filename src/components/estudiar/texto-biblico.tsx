/** Un versículo: lo que el libro impreso trae en cursiva viene *entre asteriscos*. */
export function TextoBiblico({ texto }: { texto: string }) {
  return texto.split("*").map((parte, i) => (i % 2 === 1 ? <em key={i}>{parte}</em> : parte));
}
