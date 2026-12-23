import type { Metadata } from "next";
import Link from "next/link";
import { Tarjeta } from "@/components/tarjeta";
import { RESPONSABLE, REVISION_LEGAL, VERSION_POLITICA } from "@/lib/cuenta/politica";

export const metadata: Metadata = {
  title: "Política de tratamiento de datos · Un momento con la Palabra",
  description: "Qué datos guardamos, para qué, y cómo puedes verlos, corregirlos o borrarlos.",
};

/**
 * Política de tratamiento de datos personales (Ley 1581 de 2012 y Decreto 1377 de 2013).
 * BORRADOR escrito por IA: falta la revisión de un abogado.
 */
export default function Privacidad() {
  return (
    <main>
      <header className="mb-5">
        <h1 className="text-[25px] leading-tight font-bold tracking-[-0.01em] text-texto">
          Política de tratamiento de datos personales
        </h1>
        <p className="mt-1 text-[13.5px] text-texto-suave">Versión del {VERSION_POLITICA}</p>
      </header>

      {!REVISION_LEGAL && (
        <aside
          aria-label="Aviso"
          className="mb-5 rounded-[18px] border border-borde bg-cita px-4 py-3 text-[13.5px] text-texto-medio"
        >
          <strong className="font-semibold text-texto">Borrador. </strong>
          Este texto todavía no lo revisa un abogado.
        </aside>
      )}

      <Tarjeta className="space-y-5 text-[14.5px] leading-relaxed text-texto-medio">
        <Seccion titulo="1. Quién es el responsable">
          <p>
            El responsable del tratamiento de tus datos es {RESPONSABLE.nombre}. Para cualquier
            pregunta o solicitud sobre tus datos escribe a {RESPONSABLE.contacto}.
          </p>
        </Seccion>

        <Seccion titulo="2. Qué datos guardamos">
          <ul className="list-disc space-y-1 pl-5">
            <li>Obligatorios para tener cuenta: nombres, apellidos y correo.</li>
            <li>Opcionales: celular, ciudad, parroquia y comunidad.</li>
            <li>
              Tu avance de estudio: los pasos del Camino que marcaste y tus puntajes del quiz.
            </li>
          </ul>
          <p className="mt-2">
            No pedimos contraseñas, documentos de identidad ni datos de pago. La cuenta es opcional:
            toda la app se puede usar sin ella. En «Hablando con Dios» no guardamos lo que escribes;
            solo contamos cuántos mensajes se respondieron por tema, sin saber quién los escribió.
          </p>
        </Seccion>

        <Seccion titulo="3. Datos sensibles">
          <p>
            La parroquia y la comunidad muestran tu fe, y la ley los considera datos sensibles. Por
            eso responder esas preguntas es <strong className="font-semibold">voluntario</strong>:
            puedes dejarlas en blanco y usar la app igual. Si los das, los usamos solo para lo que
            dice el punto 4.
          </p>
        </Seccion>

        <Seccion titulo="4. Para qué los usamos">
          <ul className="list-disc space-y-1 pl-5">
            <li>Crear tu cuenta y dejarte entrar con un enlace a tu correo.</li>
            <li>Guardar y mostrarte tu avance de estudio.</li>
            <li>Responder las solicitudes que nos hagas sobre tus datos.</li>
          </ul>
          <p className="mt-2">
            No los vendemos, no los compartimos con nadie para publicidad y no te enviamos
            publicidad.
          </p>
        </Seccion>

        <Seccion titulo="5. Dónde se guardan">
          <p>
            Usamos tres proveedores que guardan y procesan los datos por nosotros: Supabase (base de
            datos y cuentas) y Vercel (donde funciona la app), con servidores en Estados Unidos, y
            Brevo (envío del correo para entrar), con servidores en la Unión Europea. Brevo recibe
            tu correo y registra si abres el mensaje o tocas el enlace. Así, tus datos se transmiten
            fuera de Colombia. Ellos solo pueden usarlos para prestarnos ese servicio.
          </p>
        </Seccion>

        <Seccion titulo="6. Tus derechos">
          <p>Según la Ley 1581 de 2012, puedes:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Conocer, actualizar y corregir tus datos.</li>
            <li>Pedir prueba de la autorización que nos diste.</li>
            <li>Saber cómo hemos usado tus datos.</li>
            <li>Revocar la autorización y pedir que borremos tus datos.</li>
            <li>
              Presentar quejas ante la Superintendencia de Industria y Comercio, después de hacernos
              tu solicitud.
            </li>
          </ul>
        </Seccion>

        <Seccion titulo="7. Cómo ejercerlos">
          <p>
            Desde la app: en{" "}
            <Link href="/cuenta/perfil" className="font-semibold text-azul underline">
              Mis datos
            </Link>{" "}
            ves todo lo que guardamos de ti, lo corriges y puedes borrar tu cuenta con todo tu
            avance. También puedes escribir a {RESPONSABLE.contacto}. Respondemos las consultas en
            máximo 10 días hábiles y los reclamos en máximo 15 días hábiles, como dice la ley.
          </p>
        </Seccion>

        <Seccion titulo="8. Seguridad">
          <p>
            Cada persona solo puede ver su propia información; la base de datos lo impide para todos
            los demás. La conexión con la app va cifrada.
          </p>
        </Seccion>

        <Seccion titulo="9. Vigencia">
          <p>
            Cuando llenas el formulario para crear tu cuenta, guardamos tus datos en espera hasta
            que confirmes tu correo; si no lo confirmas, los borramos más o menos a las 24 horas.
            Guardamos tus datos mientras tengas tu cuenta. Si la borras, se borran tus datos y tu
            avance. Si cambiamos esta política, lo avisaremos en la app.
          </p>
        </Seccion>
      </Tarjeta>
    </main>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-1.5 text-[16px] font-bold text-texto">{titulo}</h2>
      {children}
    </section>
  );
}
