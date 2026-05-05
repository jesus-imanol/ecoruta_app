"use client";

import { motion } from "framer-motion";
import type { Historial } from "@/models/types";

type Props = {
  historial: Historial;
};

export function GraficaEvolucion({ historial }: Props) {
  const datos = historial.mejorD;
  const ancho = 600;
  const alto = 140;

  if (datos.length < 2) {
    return (
      <div className="glass p-5">
        <h3 className="text-sm font-semibold mb-2">Evolución de la distancia</h3>
        <div className="h-[140px] flex items-center justify-center text-white/30 text-xs">
          Esperando datos de generación
        </div>
      </div>
    );
  }

  const min = Math.min(...datos);
  const max = Math.max(...datos);
  const rango = max - min || 1;

  const puntos = datos.map((d, i) => {
    const x = (i / (datos.length - 1)) * ancho;
    const y = alto - ((d - min) / rango) * (alto - 16) - 8;
    return { x, y };
  });

  const path = puntos
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(" ");

  const area = `${path} L ${ancho} ${alto} L 0 ${alto} Z`;

  const ultimo = puntos[puntos.length - 1];

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold">Evolución de la distancia</h3>
          <p className="text-xs text-white/40">
            Mejor individuo por generación
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-white/40 uppercase tracking-wider">
            Actual
          </p>
          <p className="text-sm font-semibold text-emerald-400 tabular-nums">
            {datos[datos.length - 1].toFixed(2)} km
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${ancho} ${alto}`} className="w-full h-36">
        <defs>
          <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((frac) => (
          <line
            key={frac}
            x1={0}
            y1={alto * frac}
            x2={ancho}
            y2={alto * frac}
            stroke="rgba(255,255,255,0.05)"
            strokeDasharray="3 3"
          />
        ))}

        <motion.path
          d={area}
          fill="url(#areaGradient)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        <motion.path
          d={path}
          fill="none"
          stroke="#10b981"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5 }}
        />

        <motion.circle
          cx={ultimo.x}
          cy={ultimo.y}
          r={4}
          fill="#10b981"
          animate={{
            r: [4, 6, 4],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
          }}
        />
      </svg>

      <div className="flex justify-between mt-2 text-[10px] text-white/40 tabular-nums">
        <span>Min {min.toFixed(1)} km</span>
        <span>Max {max.toFixed(1)} km</span>
      </div>
    </div>
  );
}
