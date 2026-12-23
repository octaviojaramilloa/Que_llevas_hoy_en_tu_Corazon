/** Lo que se ve después de pedir el correo: qué hacer y dónde buscarlo. */
export function RevisaTuCorreo({ correo, nuevo = false }: { correo: string; nuevo?: boolean }) {
  return (
    <div role="status">
      <p className="text-[16px] font-semibold text-texto">
        {nuevo ? "Solo falta confirmar tu correo" : "Revisa tu correo"}
      </p>
      <p className="mt-1.5 text-[14.5px] leading-relaxed text-texto-medio">
        Te enviamos un mensaje a <strong className="font-semibold">{correo}</strong>. Ábrelo y toca
        el enlace {nuevo ? "para terminar de crear tu cuenta" : "para entrar"}. Si no lo ves en unos
        minutos, busca en la carpeta de correo no deseado.
      </p>
    </div>
  );
}
