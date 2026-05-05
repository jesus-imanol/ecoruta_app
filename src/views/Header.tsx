"use client";

import { motion } from "framer-motion";
import { Leaf } from "lucide-react";

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-center justify-between mb-6"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
          <Leaf size={20} className="text-emerald-950" strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">ECORUTAGEN</h1>
          <p className="text-xs text-white/50">
            Optimización inteligente de rutas de recolección de RSU
          </p>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5 text-white/50">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Algoritmo genético
        </div>
        <span className="text-white/20">·</span>
        <span className="text-white/50">20 contenedores</span>
        <span className="text-white/20">·</span>
        <span className="text-white/50">Qmax 8,000 kg</span>
      </div>
    </motion.header>
  );
}
