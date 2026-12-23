import type { Metadata } from "next";
import Link from "next/link";
import { Tarjeta } from "@/components/tarjeta";
import { cuentasActivas } from "@/lib/cuenta/activas";
import { RESPONSABLE, REVISION_LEGAL, VERSION_POLITICA } from "@/lib/cuenta/politica";

export const metadata: Metadata = {
  title: "Política de tratamiento de datos · Un momento con la Palabra",
  description: "Qué datos guardamos, para qué, y cómo puedes verlos, corregirlos o borrarlos.",
};

/**
 * Política de tratamiento de datos personales (Ley 1581 de 2012 y Decreto 1377 de 2013).
 * Texto entregado por el dueño el 2026-12-23, más tres aclaraciones (IA, IP y acceso del
 * administrador) que él aprobó. BORRADOR hasta la revisión de un abogado.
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
        <Seccion titulo="1. Identificación del Responsable del Tratamiento">
          <p>
            El responsable del tratamiento de tus datos personales es {RESPONSABLE.nombre}, con
            domicilio en {RESPONSABLE.domicilio}.
          </p>
          <p>
            Canal de contacto y atención de solicitudes: {RESPONSABLE.contacto} y el módulo interno{" "}
            <MisDatos /> dentro de la aplicación.
          </p>
        </Seccion>

        <Seccion titulo="2. Alcance y uso libre sin cuenta">
          <p>
            La creación de cuenta es opcional: toda la aplicación puede utilizarse sin registrarse.
          </p>
          <p>
            En la función «Hablando con Dios» no almacenamos el contenido de lo que escribes;
            únicamente registramos métricas agregadas (cantidad de mensajes respondidos por tema)
            sin asociarlas a tu identidad.
          </p>
          <p>
            Si la aplicación no reconoce el tema de tu mensaje por sus palabras, envía el texto del
            mensaje a un servicio de inteligencia artificial (Claude, de la empresa Anthropic) solo
            para elegir el tema. No le enviamos tu nombre ni tu correo. Te recomendamos no escribir
            nombres completos ni otros datos que te identifiquen a ti o a otras personas.
          </p>
          <p>
            Para aplicar el límite de 5 mensajes por día guardamos, en forma cifrada, la dirección
            de internet (IP) desde la que escribes y cuántos mensajes enviaste. No guardamos la
            dirección original. Esto aplica aunque no tengas cuenta.
          </p>
        </Seccion>

        <Seccion titulo="3. Datos personales recolectados">
          <p>Si decides crear una cuenta, tratamos las siguientes categorías de datos:</p>
          <Lista>
            <li>
              <strong className="font-semibold">Obligatorios para la cuenta:</strong> nombres,
              apellidos y correo electrónico.
            </li>
            <li>
              <strong className="font-semibold">Opcionales:</strong> teléfono celular y ciudad.
            </li>
            <li>
              <strong className="font-semibold">Datos de actividad en la app:</strong> pasos del
              Camino marcados y puntajes de quices.
            </li>
            <li>
              <strong className="font-semibold">Datos que no solicitamos:</strong> contraseñas,
              documentos de identidad, información financiera o de pago, ni datos de parroquia o
              comunidad.
            </li>
          </Lista>
        </Seccion>

        <Seccion titulo="4. Finalidades del tratamiento">
          <p>Tratamos tus datos personales para:</p>
          <Lista>
            <li>
              Crear y administrar tu cuenta, incluyendo el acceso mediante enlace de un solo uso
              enviado a tu correo.
            </li>
            <li>Guardar y mostrar tu avance de estudio (pasos del Camino y puntajes de quices).</li>
            <li>
              Atender consultas, actualizaciones, reclamos y solicitudes de supresión de datos.
            </li>
            <li>
              Gestionar el envío técnico de correos transaccionales de acceso (y, si está habilitado
              en el proveedor de correo, métricas básicas de entrega/apertura necesarias para la
              operatividad del servicio).
            </li>
            <li>
              Elaborar estadísticas internas agregadas y anonimizadas (por ejemplo, alcance por
              ciudad, si optaste por registrarla), sin fines comerciales.
            </li>
          </Lista>
          <p>
            No vendemos tus datos, no los cedemos a terceros para publicidad ni enviamos
            comunicaciones comerciales no solicitadas.
          </p>
        </Seccion>

        <Seccion titulo="5. Menores de edad">
          <p>
            El registro de cuentas y la recolección de datos personales están destinados
            exclusivamente a personas mayores de 18 años. Los menores de edad pueden acceder a los
            contenidos libres de la aplicación sin crear cuenta. Si se habilitara en el futuro el
            registro para niños, niñas o adolescentes, se exigirá autorización previa de su
            representante legal y se velará por su interés superior y derechos prevalentes (artículo
            7 de la Ley 1581 de 2012).
          </p>
        </Seccion>

        <Seccion titulo="6. Transmisión internacional de datos y encargados">
          <p>
            Para operar la aplicación, los datos se transmiten fuera de Colombia bajo esquemas de
            transmisión (encargados que tratan datos por cuenta del Responsable, respaldados por los
            respectivos acuerdos de tratamiento de datos / Data Processing Addendum de cada
            proveedor):
          </p>
          <Lista>
            <li>
              <strong className="font-semibold">Supabase</strong> (base de datos y autenticación) —
              servidores en Estados Unidos.
            </li>
            <li>
              <strong className="font-semibold">Vercel</strong> (alojamiento y ejecución de la
              aplicación) — servidores en Estados Unidos.
            </li>
            <li>
              <strong className="font-semibold">Brevo</strong> (envío de correos de acceso; puede
              registrar apertura o clic en el enlace) — servidores en la Unión Europea.
            </li>
            <li>
              <strong className="font-semibold">Anthropic</strong> (inteligencia artificial que
              elige el tema de algunos mensajes de «Hablando con Dios») — servidores fuera de
              Colombia.
            </li>
          </Lista>
          <p>
            Estos proveedores solo pueden tratar la información conforme a nuestras instrucciones y
            para prestar el servicio contratado.
          </p>
        </Seccion>

        <Seccion titulo="7. Seguridad de la información">
          <p>Implementamos medidas técnicas y organizativas razonables para proteger tus datos:</p>
          <Lista>
            <li>
              Aislamiento de acceso a nivel de base de datos para que cada usuario vea únicamente su
              propia información.
            </li>
            <li>
              Acceso administrativo limitado: el Responsable, como administrador, puede acceder a
              los datos de las cuentas, y solo lo hace para operar la aplicación y atender tus
              solicitudes.
            </li>
            <li>Cifrado en tránsito (conexión segura) en la comunicación con la aplicación.</li>
          </Lista>
        </Seccion>

        <Seccion titulo="8. Derechos de los titulares">
          <p>De conformidad con la Ley 1581 de 2012, tienes derecho a:</p>
          <Lista>
            <li>Conocer, actualizar y rectificar tus datos personales.</li>
            <li>
              Acceder en forma gratuita a tus datos objeto de tratamiento, al menos una vez cada mes
              calendario y cada vez que existan modificaciones sustanciales de esta política.
            </li>
            <li>
              Solicitar prueba de la autorización otorgada, salvo en los casos exceptuados por la
              ley.
            </li>
            <li>Ser informado sobre el uso dado a tus datos.</li>
            <li>
              Revocar la autorización y/o solicitar la supresión del dato cuando no se respeten los
              principios, derechos y garantías legales o constitucionales.
            </li>
            <li>
              Presentar quejas ante la Superintendencia de Industria y Comercio (SIC) por
              infracciones a la normatividad vigente, una vez agotado el trámite de consulta o
              reclamo ante el Responsable.
            </li>
          </Lista>
        </Seccion>

        <Seccion titulo="9. Procedimiento y plazos para ejercer tus derechos">
          <p>
            Puedes gestionar tus datos directamente en <MisDatos /> (consultar, corregir o eliminar
            tu cuenta y avance) o escribir a {RESPONSABLE.contacto} indicando tu nombre, correo
            registrado y la solicitud concreta.
          </p>
          <Lista>
            <li>
              <strong className="font-semibold">Consultas:</strong> se atenderán en un término
              máximo de 10 días hábiles. Si no fuere posible responder en ese plazo, se informará
              antes del vencimiento expresando los motivos y señalando una nueva fecha, que no
              superará los 5 días hábiles siguientes.
            </li>
            <li>
              <strong className="font-semibold">Reclamos:</strong> se atenderán en un término máximo
              de 15 días hábiles. Si no fuere posible atenderlo en ese plazo, se informará antes del
              vencimiento y se podrá prorrogar hasta por 8 días hábiles adicionales. Si el reclamo
              está incompleto, se requerirá al solicitante dentro de los 5 días siguientes para que
              subsane; transcurridos 2 meses sin respuesta, se entenderá desistido.
            </li>
          </Lista>
        </Seccion>

        <Seccion titulo="10. Vigencia de la base de datos y modificaciones">
          <Lista>
            <li>
              <strong className="font-semibold">Registros sin confirmar:</strong> los datos
              ingresados en espera de confirmación de correo se eliminan aproximadamente a las 24
              horas si no se completa la verificación.
            </li>
            <li>
              <strong className="font-semibold">Cuentas activas:</strong> la base de datos
              permanecerá vigente mientras la aplicación esté activa y mantengas tu cuenta (salvo
              plazos adicionales estrictamente exigidos por obligaciones legales o atención de
              reclamos). Al eliminar tu cuenta, se suprimen tus datos personales y tu avance
              asociado.
            </li>
            <li>
              <strong className="font-semibold">Cambios a la política:</strong> los ajustes menores
              se informarán en la aplicación. Cuando se trate de modificaciones sustanciales (como
              cambios en la identidad del Responsable o en las finalidades del tratamiento), se
              comunicarán de forma previa a su implementación y se solicitará una nueva autorización
              cuando la ley lo exija.
            </li>
          </Lista>
        </Seccion>
      </Tarjeta>
    </main>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-1.5 text-[16px] font-bold text-texto">{titulo}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function Lista({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-1 pl-5">{children}</ul>;
}

/** Enlace a "Mis datos"; con las cuentas escondidas es solo texto. */
function MisDatos() {
  if (!cuentasActivas()) return <>Mis datos</>;
  return (
    <Link href="/cuenta/perfil" className="font-semibold text-azul underline">
      Mis datos
    </Link>
  );
}
