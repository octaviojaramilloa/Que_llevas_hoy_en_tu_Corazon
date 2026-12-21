"use client";

import { useState, type KeyboardEvent } from "react";
import { calcularArcos, LIENZO, type Punto } from "@/lib/estudiar/arcos";
import { RELACIONES, type Conexion } from "@/lib/estudiar/modelos";
import { TarjetaConexion } from "./tarjeta-conexion";

const FILA_Y = [LIENZO.base + 20, LIENZO.base + 36];

/**
 * Gráfico de arcos de las conexiones de un libro. Al tocar un arco (o elegirlo con el teclado)
 * aparece debajo su explicación y el recuadro "Lee los dos pasajes".
 */
export function GraficoArcos({
  conexiones,
  nombreLibro,
}: {
  conexiones: Conexion[];
  nombreLibro: string;
}) {
  const { origenes, arcos } = calcularArcos(conexiones);
  const [elegido, setElegido] = useState(0);
  const actual = arcos[elegido] ?? arcos[0];
  if (!actual) return null;

  function alTeclado(e: KeyboardEvent, i: number) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setElegido(i);
    }
  }

  return (
    <div className="mb-6">
      <div className="rounded-[22px] bg-superficie px-2 pt-3 pb-1 shadow-tarjeta">
        <svg
          viewBox={`0 0 ${LIENZO.ancho} ${LIENZO.alto}`}
          className="block w-full"
          role="group"
          aria-label={`Arcos de conexiones de ${nombreLibro}. Elige uno para ver la explicación.`}
        >
          <line
            x1={16}
            x2={LIENZO.ancho - 16}
            y1={LIENZO.base}
            y2={LIENZO.base}
            style={{ stroke: "var(--color-borde)" }}
            strokeWidth={1.5}
          />
          {arcos.map((a, i) => {
            const color = RELACIONES[a.conexion.tipo].color;
            const activo = i === elegido;
            return (
              <g
                key={a.conexion.orden}
                role="button"
                tabIndex={0}
                aria-pressed={activo}
                aria-label={`${a.conexion.desde} con ${a.conexion.hasta}: ${RELACIONES[a.conexion.tipo].nombre}`}
                className="cursor-pointer outline-none [&:focus-visible>path:first-child]:stroke-[6]"
                onClick={() => setElegido(i)}
                onKeyDown={(e) => alTeclado(e, i)}
              >
                <path
                  d={a.trazo}
                  fill="none"
                  strokeLinecap="round"
                  strokeWidth={activo ? 4 : 2.5}
                  style={{ stroke: color, opacity: activo ? 1 : 0.4 }}
                />
                {/* Franja invisible más ancha: así el arco es fácil de tocar con el dedo. */}
                <path d={a.trazo} fill="none" stroke="transparent" strokeWidth={18} />
                <circle
                  cx={a.destino.x}
                  cy={LIENZO.base}
                  r={activo ? 7 : 5}
                  style={{ fill: color }}
                />
                <Etiqueta punto={a.destino} activo={activo} />
              </g>
            );
          })}
          {origenes.map((p) => (
            <g key={p.referencia} aria-hidden="true">
              <circle cx={p.x} cy={LIENZO.base} r={7} style={{ fill: "var(--color-azul)" }} />
              <Etiqueta punto={p} activo={p.referencia === actual.conexion.desde} />
            </g>
          ))}
          <text
            x={102}
            y={LIENZO.alto - 6}
            textAnchor="middle"
            fontSize={11.5}
            fontWeight={600}
            style={{ fill: "var(--color-azul)" }}
            aria-hidden="true"
          >
            {nombreLibro}
          </text>
          <text
            x={260}
            y={LIENZO.alto - 6}
            textAnchor="middle"
            fontSize={11.5}
            style={{ fill: "var(--color-texto-suave)" }}
            aria-hidden="true"
          >
            Otros libros
          </text>
        </svg>
      </div>
      <p className="mt-2 mb-3 text-center text-[13px] text-texto-suave">
        Toca un arco para ver qué une a los dos pasajes.
      </p>

      <div aria-live="polite">
        <TarjetaConexion conexion={actual.conexion}>
          <LeeLosDos desde={actual.conexion.desde} hasta={actual.conexion.hasta} />
        </TarjetaConexion>
      </div>
    </div>
  );
}

function Etiqueta({ punto, activo }: { punto: Punto; activo: boolean }) {
  return (
    <text
      x={punto.x}
      y={FILA_Y[punto.fila]}
      textAnchor="middle"
      fontSize={11}
      fontWeight={activo ? 700 : 500}
      style={{ fill: activo ? "var(--color-texto)" : "var(--color-texto-suave)" }}
    >
      {punto.referencia}
    </text>
  );
}

/** Los dos pasajes, numerados. Sin texto bíblico hasta elegir la edición católica (Fase 5). */
function LeeLosDos({ desde, hasta }: { desde: string; hasta: string }) {
  return (
    <div className="mt-3 rounded-[14px] bg-cita p-3.5">
      <p className="text-[13.5px] font-semibold text-texto">Lee los dos pasajes</p>
      <ol className="mt-1.5 list-inside list-decimal text-[14.5px] font-semibold text-azul">
        <li>{desde}</li>
        <li>{hasta}</li>
      </ol>
      <p className="mt-1.5 text-[13px] text-texto-suave">
        Búscalos en tu Biblia y léelos uno después del otro. El texto aparecerá aquí cuando elijamos
        la edición católica.
      </p>
    </div>
  );
}
