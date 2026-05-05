"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { obtenerDatos, PROBLEMA, ESCENARIOS } from "@/models/contenedores";
import { generarPoblacion, ejecutarEvolucionStep } from "@/models/genetico";
import type { ConfigEscenario, Historial, Individuo, Cromosoma } from "@/models/types";

export type EstadoEvolucion = "idle" | "corriendo" | "pausado" | "finalizado";

export function useEcorutagenViewModel() {
  const datos = useMemo(() => obtenerDatos(), []);
  const config = PROBLEMA;

  const [escenarioIdx, setEscenarioIdx] = useState(1);
  const escenario: ConfigEscenario = ESCENARIOS[escenarioIdx];

  const [estado, setEstado] = useState<EstadoEvolucion>("idle");
  const [generacionActual, setGeneracionActual] = useState(0);
  const [historial, setHistorial] = useState<Historial>({
    mejorAptitud: [],
    peorAptitud: [],
    promedioAptitud: [],
    mejorD: [],
    mejorT: [],
    mejorC: [],
    mejorE: [],
  });
  const [mejor, setMejor] = useState<Individuo | null>(null);
  const [velocidad, setVelocidad] = useState(30);

  const generatorRef = useRef<Generator | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const reiniciar = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    generatorRef.current = null;
    setEstado("idle");
    setGeneracionActual(0);
    setHistorial({
      mejorAptitud: [],
      peorAptitud: [],
      promedioAptitud: [],
      mejorD: [],
      mejorT: [],
      mejorC: [],
      mejorE: [],
    });
    setMejor(null);
  }, []);

  const iniciar = useCallback(() => {
    reiniciar();
    const poblacion: Cromosoma[] = generarPoblacion(escenario.nIndividuos, datos.n);
    generatorRef.current = ejecutarEvolucionStep(poblacion, datos, config, escenario);
    setEstado("corriendo");
  }, [datos, config, escenario, reiniciar]);

  const pausar = useCallback(() => {
    setEstado((prev) => (prev === "corriendo" ? "pausado" : prev));
  }, []);

  const reanudar = useCallback(() => {
    setEstado((prev) => (prev === "pausado" ? "corriendo" : prev));
  }, []);

  useEffect(() => {
    if (estado !== "corriendo" || !generatorRef.current) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const tick = () => {
      if (!generatorRef.current) return;
      const { value, done } = generatorRef.current.next();
      if (done || !value) {
        setEstado("finalizado");
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        return;
      }

      const paso = value as {
        generacion: number;
        historial: Historial;
        mejor: Individuo;
        terminado: boolean;
      };

      setGeneracionActual(paso.generacion);
      setHistorial(paso.historial);
      setMejor(paso.mejor);

      if (paso.terminado) {
        setEstado("finalizado");
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    };

    intervalRef.current = setInterval(tick, Math.max(1, 1000 / velocidad));

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [estado, velocidad]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return {
    datos,
    config,
    escenario,
    escenarioIdx,
    estado,
    generacionActual,
    historial,
    mejor,
    velocidad,
    setVelocidad,
    setEscenarioIdx: (idx: number) => {
      reiniciar();
      setEscenarioIdx(idx);
    },
    iniciar,
    pausar,
    reanudar,
    reiniciar,
    escenarios: ESCENARIOS,
  };
}
