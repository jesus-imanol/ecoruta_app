"use client";

import { motion } from "framer-motion";
import { Play, Pause, RotateCcw, Gauge } from "lucide-react";
import type { ConfigEscenario } from "@/models/types";
import type { EstadoEvolucion } from "@/viewmodels/useEcorutagenViewModel";
import { cn } from "@/lib/utils";

type Props = {
  estado: EstadoEvolucion;
  generacionActual: number;
  totalGeneraciones: number;
  escenarios: ConfigEscenario[];
  escenarioIdx: number;
  onEscenarioChange: (idx: number) => void;
  onIniciar: () => void;
  onPausar: () => void;
  onReanudar: () => void;
  onReiniciar: () => void;
  velocidad: number;
  onVelocidadChange: (v: number) => void;
};

export function PanelControl({
  estado,
  generacionActual,
  totalGeneraciones,
  escenarios,
  escenarioIdx,
  onEscenarioChange,
  onIniciar,
  onPausar,
  onReanudar,
  onReiniciar,
  velocidad,
  onVelocidadChange,
}: Props) {
  const progreso = totalGeneraciones > 0 ? (generacionActual / totalGeneraciones) * 100 : 0;
  const corriendo = estado === "corriendo";
  const pausado = estado === "pausado";

  return (
    <div className="glass p-5 space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Control del algoritmo</h2>
        <p className="text-xs text-white/50 mt-0.5">
          Configura y ejecuta la evolución genética
        </p>
      </div>

      <div>
        <label className="text-xs uppercase tracking-wider text-white/40 mb-2 block">
          Escenario
        </label>
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/30 rounded-xl border border-white/5">
          {escenarios.map((esc, idx) => (
            <button
              key={esc.nombre}
              onClick={() => onEscenarioChange(idx)}
              className={cn(
                "relative px-3 py-2 text-xs font-medium rounded-lg transition-colors",
                escenarioIdx === idx
                  ? "text-white"
                  : "text-white/50 hover:text-white/80",
              )}
            >
              {escenarioIdx === idx && (
                <motion.div
                  layoutId="escenario-active"
                  className="absolute inset-0 bg-emerald-500/20 border border-emerald-400/30 rounded-lg"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative">{esc.nombre}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="bg-black/30 rounded-lg p-3 border border-white/5">
          <p className="text-white/40">Población</p>
          <p className="text-white font-semibold text-base mt-0.5 tabular-nums">
            {escenarios[escenarioIdx].nIndividuos}
          </p>
        </div>
        <div className="bg-black/30 rounded-lg p-3 border border-white/5">
          <p className="text-white/40">Generaciones</p>
          <p className="text-white font-semibold text-base mt-0.5 tabular-nums">
            {escenarios[escenarioIdx].nGeneraciones}
          </p>
        </div>
        <div className="bg-black/30 rounded-lg p-3 border border-white/5">
          <p className="text-white/40">P. cruza</p>
          <p className="text-white font-semibold text-base mt-0.5 tabular-nums">
            {escenarios[escenarioIdx].pCruza.toFixed(2)}
          </p>
        </div>
        <div className="bg-black/30 rounded-lg p-3 border border-white/5">
          <p className="text-white/40">P. mutación</p>
          <p className="text-white font-semibold text-base mt-0.5 tabular-nums">
            {escenarios[escenarioIdx].pMutacionIndividuo.toFixed(2)}
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2 text-xs">
          <span className="text-white/40 uppercase tracking-wider">Progreso</span>
          <span className="text-white/70 tabular-nums">
            {generacionActual} / {totalGeneraciones}
          </span>
        </div>
        <div className="h-2 bg-black/30 rounded-full overflow-hidden border border-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-500 to-blue-500"
            initial={{ width: 0 }}
            animate={{ width: `${progreso}%` }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2 text-xs">
          <span className="flex items-center gap-1.5 text-white/40 uppercase tracking-wider">
            <Gauge size={12} />
            Velocidad
          </span>
          <span className="text-white/70 tabular-nums">{velocidad} gen/s</span>
        </div>
        <input
          type="range"
          min={1}
          max={100}
          value={velocidad}
          onChange={(e) => onVelocidadChange(Number(e.target.value))}
          className="w-full accent-emerald-500"
        />
      </div>

      <div className="flex gap-2">
        {estado === "idle" || estado === "finalizado" ? (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onIniciar}
            className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold py-3 rounded-xl transition-colors"
          >
            <Play size={16} fill="currentColor" />
            {estado === "finalizado" ? "Ejecutar de nuevo" : "Iniciar"}
          </motion.button>
        ) : corriendo ? (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onPausar}
            className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-amber-950 font-semibold py-3 rounded-xl transition-colors"
          >
            <Pause size={16} fill="currentColor" />
            Pausar
          </motion.button>
        ) : pausado ? (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={onReanudar}
            className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold py-3 rounded-xl transition-colors"
          >
            <Play size={16} fill="currentColor" />
            Reanudar
          </motion.button>
        ) : null}

        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={onReiniciar}
          className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white/80 py-3 px-4 rounded-xl transition-colors border border-white/10"
          aria-label="Reiniciar"
        >
          <RotateCcw size={16} />
        </motion.button>
      </div>
    </div>
  );
}
