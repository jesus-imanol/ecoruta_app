"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useMemo } from "react";
import type { Datos, Individuo } from "@/models/types";

type Props = {
  datos: Datos;
  mejor: Individuo | null;
};

const COLORES_SUBRUTA = ["#10b981", "#3b82f6", "#f59e0b", "#a855f7", "#ec4899"];

export function MapaRuta({ datos, mejor }: Props) {
  const { deposito, contenedores } = datos;

  const bounds = useMemo(() => {
    const todosX = [deposito.x, ...contenedores.map((c) => c.x)];
    const todosY = [deposito.y, ...contenedores.map((c) => c.y)];
    const margin = 1.2;
    return {
      minX: Math.min(...todosX) - margin,
      maxX: Math.max(...todosX) + margin,
      minY: Math.min(...todosY) - margin,
      maxY: Math.max(...todosY) + margin,
    };
  }, [deposito, contenedores]);

  const ancho = 800;
  const alto = 600;

  const aX = (x: number) =>
    ((x - bounds.minX) / (bounds.maxX - bounds.minX)) * ancho;
  const aY = (y: number) =>
    alto - ((y - bounds.minY) / (bounds.maxY - bounds.minY)) * alto;

  const lookupContenedor = useMemo(() => {
    const m: Record<number, { x: number; y: number; demanda: number }> = {};
    for (const c of contenedores) m[c.id] = c;
    return m;
  }, [contenedores]);

  const contenedoresVisitados = useMemo(() => {
    if (!mejor) return new Set<number>();
    return new Set(mejor.cromosoma.secuencia);
  }, [mejor]);

  const pathsPorSubruta = useMemo(() => {
    if (!mejor) return [];
    return mejor.resultado.subrutas.map((subruta) => {
      const puntos: { x: number; y: number }[] = [
        { x: aX(deposito.x), y: aY(deposito.y) },
      ];
      for (const parada of subruta.paradas) {
        if (parada.nodo === 0) {
          puntos.push({ x: aX(deposito.x), y: aY(deposito.y) });
        } else {
          const c = lookupContenedor[parada.nodo];
          if (c) puntos.push({ x: aX(c.x), y: aY(c.y) });
        }
      }
      return puntos;
    });
  }, [mejor, deposito, lookupContenedor]);

  return (
    <div className="glass p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Mapa de ruta</h2>
          <p className="text-xs text-white/50">
            {contenedores.length} contenedores · depósito central
          </p>
        </div>
        {mejor && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-right"
          >
            <p className="text-xs uppercase tracking-wider text-white/40">
              Distancia
            </p>
            <p className="text-xl font-semibold text-emerald-400 tabular-nums">
              {mejor.resultado.D_total.toFixed(2)} km
            </p>
          </motion.div>
        )}
      </div>

      <div className="relative flex-1 rounded-xl overflow-hidden bg-black/20 border border-white/5">
        <div className="absolute inset-0 grid-pattern opacity-40" />

        <svg
          viewBox={`0 0 ${ancho} ${alto}`}
          className="relative w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {COLORES_SUBRUTA.map((color, idx) => (
              <marker
                key={idx}
                id={`arrow-${idx}`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
              </marker>
            ))}
          </defs>

          {pathsPorSubruta.map((puntos, idx) => {
            const color = COLORES_SUBRUTA[idx % COLORES_SUBRUTA.length];
            const d = puntos
              .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
              .join(" ");
            return (
              <motion.path
                key={`${idx}-${mejor?.aptitud ?? 0}`}
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                markerEnd={`url(#arrow-${idx % COLORES_SUBRUTA.length})`}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 1.2, ease: "easeInOut" }}
              />
            );
          })}

          {contenedores.map((c) => {
            const visitado = contenedoresVisitados.has(c.id);
            return (
              <g key={c.id}>
                {visitado && (
                  <motion.circle
                    cx={aX(c.x)}
                    cy={aY(c.y)}
                    r={14}
                    fill="#10b981"
                    opacity={0.2}
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.4, 1] }}
                    transition={{ duration: 0.6 }}
                  />
                )}
                <motion.circle
                  cx={aX(c.x)}
                  cy={aY(c.y)}
                  r={9}
                  fill={visitado ? "#10b981" : "#1f2937"}
                  stroke={visitado ? "#34d399" : "rgba(255,255,255,0.3)"}
                  strokeWidth={1.5}
                  whileHover={{ scale: 1.3 }}
                />
                <text
                  x={aX(c.x)}
                  y={aY(c.y) + 3}
                  textAnchor="middle"
                  fontSize="9"
                  fill={visitado ? "#052e16" : "rgba(255,255,255,0.7)"}
                  fontWeight={600}
                  pointerEvents="none"
                >
                  {c.id}
                </text>
                <text
                  x={aX(c.x)}
                  y={aY(c.y) - 14}
                  textAnchor="middle"
                  fontSize="9"
                  fill="rgba(255,255,255,0.4)"
                  pointerEvents="none"
                >
                  {c.demanda}kg
                </text>
              </g>
            );
          })}

          <g>
            <circle
              cx={aX(deposito.x)}
              cy={aY(deposito.y)}
              r={20}
              fill="#ef4444"
              opacity={0.2}
              className="pulse-ring"
            />
            <rect
              x={aX(deposito.x) - 13}
              y={aY(deposito.y) - 13}
              width={26}
              height={26}
              rx={4}
              fill="#ef4444"
              stroke="#fca5a5"
              strokeWidth={2}
            />
            <text
              x={aX(deposito.x)}
              y={aY(deposito.y) + 4}
              textAnchor="middle"
              fontSize="10"
              fill="white"
              fontWeight={700}
              pointerEvents="none"
            >
              DEP
            </text>
          </g>
        </svg>
      </div>

      <AnimatePresence>
        {mejor && mejor.resultado.subrutas.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex flex-wrap gap-2"
          >
            {mejor.resultado.subrutas.map((sub, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: COLORES_SUBRUTA[i % COLORES_SUBRUTA.length] }}
                />
                Viaje {i + 1} · vehículo {sub.vehiculo}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
