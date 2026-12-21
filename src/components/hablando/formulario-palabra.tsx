"use client";

import { useState, type FormEvent } from "react";
import { Boton } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";
import { guardarEnDiario } from "@/lib/diario";
import type { RespuestaPalabra as Respuesta } from "@/lib/responder";
import { RespuestaPalabra } from "./respuesta-palabra";

const LARGO_MAXIMO = 500;
const ERROR_GENERICO =
  "No pudimos generar una respuesta ahora mismo. Intenta de nuevo en un momento.";

async function pedirRespuesta(mensaje: string): Promise<Respuesta> {
  const res = await fetch("/api/responder", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mensaje }),
  });
  const datos: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const error = (datos as { error?: unknown } | null)?.error;
    throw new Error(typeof error === "string" ? error : ERROR_GENERICO);
  }
  return datos as Respuesta;
}

export function FormularioPalabra() {
  const [entrada, setEntrada] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const mensaje = entrada.trim();
    setError(null);
    if (!mensaje) return;

    setCargando(true);
    try {
      const nueva = await pedirRespuesta(mensaje);
      setRespuesta(nueva);
      guardarEnDiario(mensaje, nueva.referencia, nueva.tema);
    } catch (e) {
      setError(e instanceof Error ? e.message : ERROR_GENERICO);
    } finally {
      setCargando(false);
    }
  }

  function borrar() {
    setEntrada("");
    setRespuesta(null);
    setError(null);
  }

  return (
    <>
      <Tarjeta>
        <form onSubmit={enviar}>
          <label htmlFor="entrada" className="mb-2.5 block text-[14.5px] font-semibold text-texto">
            ¿Qué llevas hoy en el corazón?
          </label>
          <textarea
            id="entrada"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            maxLength={LARGO_MAXIMO}
            placeholder="Ej: Tengo una reunión importante mañana y siento mucha ansiedad por cómo va a salir..."
            aria-describedby={error ? "error-msg" : undefined}
            className="min-h-[110px] w-full resize-y rounded-2xl border-[1.5px] border-borde bg-campo p-3.5 text-[14.5px] text-texto placeholder:text-texto-suave focus:border-azul focus:ring-[3px] focus:ring-azul/15 focus:outline-none"
          />
          <div className="mt-3.5 flex flex-wrap gap-2">
            <Boton type="submit" disabled={cargando}>
              {cargando ? "Escuchando..." : "Compartir con Dios"}
            </Boton>
            <Boton variante="secundario" onClick={borrar}>
              Borrar
            </Boton>
          </div>
          {error && (
            <p
              id="error-msg"
              role="alert"
              className="mt-3 rounded-xl bg-error-fondo px-3.5 py-2.5 text-[13px] text-error"
            >
              {error}
            </p>
          )}
        </form>
      </Tarjeta>
      {respuesta && <RespuestaPalabra respuesta={respuesta} />}
    </>
  );
}
