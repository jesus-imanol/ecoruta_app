"use client";

import { motion } from "framer-motion";
import type { Individuo, ConfigProblema } from "@/models/types";

type Props = {
  mejor: Individuo | null;
  config: ConfigProblema;
};

export function BarraCarga({ mejor, config }: Props) {
  if (!mejor) {
    return (
      <div className="glass p-5">
        <h3 className="text-sm font-semibold mb-2">Perfil de carga</h3>
        <div className="h-20 flex items-center justify-center text-white/30 text-xs">
          Sin datos todavía
        </div>
      </div>
    );
  }

  const paradas = mejor.resultado.paradas;
  const Qmax = config.Qmax;
  const Uc = mejor.cromosoma.umbralCarga;

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold">Perfil de carga</h3>
          <p className="text-xs text-white/40">
            Qmax: {Qmax.toLocaleString()} kg · Umbral Uc: {(Uc * 100).toFixed(0)}%
          </p>
        </div>
      </div>

      <div className="relative h-32 flex items-end gap-0.5 rounded-lg bg-black/30 border border-white/5 p-3 overflow-x-auto">
        <div
          className="absolute left-3 right-3 border-t border-dashed border-amber-400/60 pointer-events-none"
          style={{ bottom: `${12 + (Uc * (128 - 24))}px` }}
        >
          <span className="absolute -top-4 right-0 text-[10px] text-amber-400/80 font-medium">
            Umbral {(Uc * 100).toFixed(0)}%
          </span>
        </div>

        {paradas.map((parada, i) => {
          const pct = (parada.Q_j / Qmax) * 100;
          const esDeposito = parada.nodo === 0;
          const llenoAlto = pct >= Uc * 100;

          return (
            <motion.div
              key={`${parada.j}-${i}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: `${Math.max(pct, 2)}%`, opacity: 1 }}
              transition={{ delay: i * 0.008, duration: 0.3 }}
              className={`flex-1 min-w-[6px] rounded-t-sm ${
                esDeposito
                  ? "bg-rose-500/60"
                  : llenoAlto
                    ? "bg-amber-400"
                    : "bg-emerald-400"
              }`}
              title={`${parada.nombre}: ${parada.Q_j.toFixed(0)} kg`}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-4 mt-3 text-[10px] text-white/50">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-emerald-400" />
          Normal
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-amber-400" />
          Umbral alcanzado
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-rose-500/60" />
          Depósito
        </div>
      </div>
    </div>
  );
}
