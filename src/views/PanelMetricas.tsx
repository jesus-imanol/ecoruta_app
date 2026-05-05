"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Route, Clock, DollarSign, Package, TrendingUp, RefreshCw } from "lucide-react";
import type { Individuo } from "@/models/types";
import { formatNumber, formatCurrency, formatTime } from "@/lib/utils";

type Props = {
  mejor: Individuo | null;
  generacion: number;
};

type Metrica = {
  icon: typeof Route;
  label: string;
  value: string;
  subvalue?: string;
  color: string;
  glow: string;
};

export function PanelMetricas({ mejor, generacion }: Props) {
  const metricas: Metrica[] = mejor
    ? [
        {
          icon: Route,
          label: "Distancia total",
          value: `${formatNumber(mejor.resultado.D_total)} km`,
          color: "text-emerald-400",
          glow: "shadow-emerald-500/20",
        },
        {
          icon: Clock,
          label: "Tiempo total",
          value: formatTime(mejor.resultado.T_total),
          subvalue: `${formatNumber(mejor.resultado.T_total, 0)} min`,
          color: "text-blue-400",
          glow: "shadow-blue-500/20",
        },
        {
          icon: DollarSign,
          label: "Costo operativo",
          value: formatCurrency(mejor.resultado.C_op),
          color: "text-amber-400",
          glow: "shadow-amber-500/20",
        },
        {
          icon: Package,
          label: "Eficiencia de carga",
          value: `${formatNumber(mejor.resultado.E_carga * 100, 1)}%`,
          color: "text-purple-400",
          glow: "shadow-purple-500/20",
        },
        {
          icon: RefreshCw,
          label: "Retornos al depósito",
          value: `${mejor.resultado.R}`,
          color: "text-rose-400",
          glow: "shadow-rose-500/20",
        },
        {
          icon: TrendingUp,
          label: "Aptitud",
          value: formatNumber(mejor.aptitud, 4),
          subvalue: `gen ${generacion}`,
          color: "text-white",
          glow: "shadow-white/10",
        },
      ]
    : [];

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Mejor individuo</h2>
          <p className="text-xs text-white/50">
            Métricas del cromosoma con mayor aptitud
          </p>
        </div>
      </div>

      {!mejor ? (
        <div className="flex items-center justify-center h-48 text-white/30 text-sm">
          Inicia la evolución para ver resultados
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <AnimatePresence mode="popLayout">
            {metricas.map((m, i) => {
              const Icon = m.icon;
              return (
                <motion.div
                  key={m.label}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="bg-black/30 border border-white/5 rounded-xl p-4"
                >
                  <div className="flex items-center gap-2 text-xs text-white/40 uppercase tracking-wider">
                    <Icon size={12} className={m.color} />
                    <span>{m.label}</span>
                  </div>
                  <motion.p
                    key={m.value}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-2 text-lg font-bold tabular-nums ${m.color}`}
                  >
                    {m.value}
                  </motion.p>
                  {m.subvalue && (
                    <p className="text-xs text-white/40 tabular-nums">{m.subvalue}</p>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
