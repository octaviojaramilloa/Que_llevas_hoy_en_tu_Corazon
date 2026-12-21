import { BotonCompartir } from "@/components/hablando/boton-compartir";
import { FormularioPalabra } from "@/components/hablando/formulario-palabra";
import { TuCamino } from "@/components/hablando/tu-camino";

/** Pestaña 1: "Hablando con Dios". Funciona igual que la versión anterior de la app. */
export default function HablandoConDios() {
  return (
    <main>
      <header className="mb-[22px] text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-superficie text-2xl shadow-marca"
        >
          🕊️
        </div>
        <h1 className="mb-2 text-[25px] font-bold tracking-[-0.01em] text-texto">
          Un momento con la Palabra
        </h1>
        <p className="mb-3.5 text-[14.5px] text-texto-suave">
          Cuéntale a Dios lo que llevas hoy y busca una luz en la Escritura
        </p>
        <BotonCompartir />
      </header>

      <p className="my-[22px] rounded-[18px] bg-superficie px-[18px] py-4 text-[12.5px] leading-relaxed text-texto-suave shadow-suave">
        Esta herramienta no es Dios respondiendo por teléfono ni sustituye la oración personal, los
        sacramentos ni la guía de un sacerdote o director espiritual. Es una ayuda sencilla para
        encontrar un pasaje bíblico que pueda acompañar lo que sientes. Para decisiones grandes o
        momentos difíciles, sigue buscando también el consejo de personas de confianza. Un asistente
        de IA puede ayudar a entender mejor lo que escribes, pero la cita bíblica que recibes
        siempre viene de una base fija y verificada — nunca es inventada por la IA.
      </p>

      <FormularioPalabra />
      <TuCamino />

      <footer className="mt-9 text-center text-[11.5px] text-texto-suave">
        Hecho con cariño para acompañar tu oración diaria.
      </footer>
    </main>
  );
}
