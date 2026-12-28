"use client";

import { useState } from "react";
import type { Lugar, Mapa } from "@/lib/estudiar/mapas";

/** La longitud se encoge según la latitud media (34°), igual que en el fondo del mapa. */
const ESCALA_X = Math.cos((34 * Math.PI) / 180);
const x = (l: Lugar) => l.lon * ESCALA_X;
const y = (l: Lugar) => -l.lat;

/** Nombres para orientarse. Solo se muestran los que caben en la vista. */
const REFERENCIAS = [
  { texto: "Mar Mediterráneo", lon: 32.6, lat: 33.6 },
  { texto: "Mar Caspio", lon: 50.3, lat: 39.5 },
  { texto: "Mar Negro", lon: 37, lat: 43 },
  { texto: "Golfo Pérsico", lon: 49.8, lat: 28.6 },
  { texto: "Mar Rojo", lon: 35.8, lat: 26 },
  { texto: "Río Nilo", lon: 32.4, lat: 27.4 },
  { texto: "Río Éufrates", lon: 40.6, lat: 35.4 },
  { texto: "Río Tigris", lon: 44.6, lat: 35.2 },
  { texto: "Mar Muerto", lon: 36.05, lat: 31.45 },
  { texto: "Mar de Galilea", lon: 36.15, lat: 32.8 },
  { texto: "Río Jordán", lon: 35.95, lat: 32.05 },
];
/** Los nombres de sitios pequeños solo se ven de cerca. */
const PEQUENOS = new Set(["Mar Muerto", "Mar de Galilea", "Río Jordán"]);

/** La zona de Canaán, donde los lugares quedan muy juntos y necesitan verse de cerca. */
const CANAAN = { oeste: 33.9, este: 36.5, sur: 30.9, norte: 32.9 };
const enCanaan = (l: Lugar) =>
  l.lon >= CANAAN.oeste && l.lon <= CANAAN.este && l.lat >= CANAAN.sur && l.lat <= CANAAN.norte;

/** Recuadro (proporción 4:3) que contiene los lugares, con margen. */
function encuadre(lugares: Lugar[], anchoMinimo: number) {
  const xs = lugares.map(x);
  const ys = lugares.map(y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const ancho = Math.max((x1 - x0) * 1.25, (y1 - y0) * 1.25 * (4 / 3), anchoMinimo);
  const alto = ancho * 0.75;
  return { x: (x0 + x1) / 2 - ancho / 2, y: (y0 + y1) / 2 - alto / 2, ancho, alto };
}

export function MapaLugares({
  mapa,
  fondo,
}: {
  mapa: Mapa;
  fondo: { tierra: string; lagos: string; rios: string };
}) {
  const [indice, setIndice] = useState(0);
  const [cerca, setCerca] = useState(false);
  const [elegido, setElegido] = useState<number | null>(null);
  const parte = mapa.partes[indice] ?? mapa.partes[0]!;
  const todos = [...parte.lugares, ...parte.otros];
  const cercanos = todos.filter(enCanaan);
  const hayVistaCercana = cercanos.length > 1 && cercanos.length < todos.length;
  const vistaCercana = cerca && hayVistaCercana;
  const soloCanaan = todos.every(enCanaan);
  const caja = encuadre(vistaCercana ? cercanos : todos, vistaCercana || soloCanaan ? 2.6 : 13);
  /** Cuánto mide en el mapa un punto de una pantalla de celular (~340 de ancho). */
  const u = caja.ancho / 340;
  /** En la vista amplia, los lugares de Canaán son solo puntos: los números se pisarían. */
  const conNumero = (l: Lugar) => vistaCercana || !hayVistaCercana || !enCanaan(l);

  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-2" aria-label="Partes del libro">
        {mapa.partes.map((p, i) => (
          <li key={p.nombre}>
            <Pastilla
              activa={i === indice}
              onClick={() => {
                setIndice(i);
                setCerca(false);
                setElegido(null);
              }}
            >
              {p.nombre}
            </Pastilla>
          </li>
        ))}
      </ul>

      <div className="overflow-hidden rounded-[18px] bg-superficie shadow-item">
        <svg
          viewBox={`${caja.x} ${caja.y} ${caja.ancho} ${caja.alto}`}
          className="bg-mapa-agua block aspect-[4/3] w-full"
          role="img"
          aria-label={`Mapa de ${parte.nombre}: ${todos.map((l) => l.nombre).join(", ")}`}
        >
          <path
            d={fondo.tierra}
            className="fill-mapa-tierra stroke-mapa-costa"
            strokeWidth={u * 0.8}
          />
          <path
            d={fondo.lagos}
            className="fill-mapa-agua stroke-mapa-costa"
            strokeWidth={u * 0.8}
          />
          <path d={fondo.rios} fill="none" className="stroke-mapa-costa" strokeWidth={u * 1.4} />
          {REFERENCIAS.filter((r) => caja.ancho < 6 || !PEQUENOS.has(r.texto)).map((r) => (
            <text
              key={r.texto}
              x={r.lon * ESCALA_X}
              y={-r.lat}
              textAnchor="middle"
              fontSize={u * 11}
              fontStyle="italic"
              className="fill-texto-medio"
            >
              {r.texto}
            </text>
          ))}
          {parte.recorrido && (
            <polyline
              points={parte.lugares.map((l) => `${x(l)},${y(l)}`).join(" ")}
              fill="none"
              className="stroke-rel-lo-completa"
              strokeWidth={u * 2}
              strokeDasharray={`${u * 5} ${u * 4}`}
              strokeLinejoin="round"
            />
          )}
          {todos.map((l, i) => {
            const activo = elegido === i;
            const numero = conNumero(l);
            return (
              <g key={`${l.nombre}-${i}`} onClick={() => setElegido(i)} className="cursor-pointer">
                <circle
                  cx={x(l)}
                  cy={y(l)}
                  r={u * (activo ? 13 : numero ? 9.5 : 4)}
                  className={`stroke-superficie ${activo ? "fill-rel-lo-completa" : "fill-azul"}`}
                  strokeWidth={u * 1.5}
                />
                {(numero || activo) && (
                  <text
                    x={x(l)}
                    y={y(l)}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={u * 11}
                    fontWeight={700}
                    className="fill-sobre-azul"
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {hayVistaCercana && (
        <div className="mt-3 flex gap-2">
          <Pastilla activa={!vistaCercana} onClick={() => setCerca(false)}>
            Todo el recorrido
          </Pastilla>
          <Pastilla activa={vistaCercana} onClick={() => setCerca(true)}>
            Canaán de cerca
          </Pastilla>
        </div>
      )}

      <p className="mt-3 text-[13.5px] leading-relaxed text-texto-suave">
        {parte.capitulos}. {parte.nota}{" "}
        {parte.recorrido &&
          "La línea punteada muestra el orden del viaje, no el camino exacto que siguieron."}
      </p>

      <ol className="mt-3 space-y-2">
        {todos.map((l, i) => (
          <li key={`${l.nombre}-${i}`}>
            <button
              type="button"
              aria-pressed={elegido === i}
              onClick={() => {
                setElegido(i);
                if (hayVistaCercana) setCerca(enCanaan(l));
              }}
              className={`flex w-full gap-3 rounded-[18px] bg-superficie p-3.5 text-left shadow-item focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
                elegido === i ? "ring-2 ring-azul" : ""
              }`}
            >
              <span className="flex size-6 flex-none items-center justify-center rounded-full bg-etiqueta text-[13px] font-bold text-azul">
                {i + 1}
              </span>
              <span className="block">
                <span className="block text-[15px] font-semibold text-texto">
                  {l.nombre} <span className="font-normal text-texto-suave">· {l.referencia}</span>
                </span>
                <span className="block text-[14px] leading-relaxed text-texto-medio">
                  {l.que_paso}
                </span>
                {l.aproximado && (
                  <span className="block text-[13px] text-texto-suave">Ubicación aproximada</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Pastilla({
  activa,
  onClick,
  children,
}: {
  activa: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={activa}
      onClick={onClick}
      className={`min-h-11 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul ${
        activa
          ? "bg-azul text-sobre-azul"
          : "bg-superficie text-texto-medio shadow-item hover:text-azul"
      }`}
    >
      {children}
    </button>
  );
}
