import type { Cromosoma, Datos, ConfigProblema, ResultadoSimulacion, Individuo } from "./types";
import { simularRuta } from "./simulacion";

type Rangos = {
  Dmin: number; Dmax: number;
  Tmin: number; Tmax: number;
  Cmin: number; Cmax: number;
};

function calcularRangos(resultados: ResultadoSimulacion[]): Rangos {
  const D = resultados.map(r => r.D_total);
  const T = resultados.map(r => r.T_total);
  const C = resultados.map(r => r.C_op);
  return {
    Dmin: Math.min(...D), Dmax: Math.max(...D),
    Tmin: Math.min(...T), Tmax: Math.max(...T),
    Cmin: Math.min(...C), Cmax: Math.max(...C),
  };
}

function normalizar(valor: number, vmin: number, vmax: number): number {
  if (vmax === vmin) return 0;
  return (valor - vmin) / (vmax - vmin);
}

export function calcularAptitud(
  resultado: ResultadoSimulacion,
  rangos: Rangos,
  turno: number,
): number {
  const Dnorm = normalizar(resultado.D_total, rangos.Dmin, rangos.Dmax);
  const Tnorm = normalizar(resultado.T_total, rangos.Tmin, rangos.Tmax);
  const Cnorm = normalizar(resultado.C_op, rangos.Cmin, rangos.Cmax);

  let Ecarga = resultado.E_carga;
  if (Ecarga <= 0) Ecarga = 0.001;

  const denominador = (1 + Dnorm) * (1 + Tnorm) * (1 + Cnorm);
  let aptitud = Ecarga / denominador;

  if (resultado.T_total > turno) {
    aptitud *= 0.01;
  }

  return Math.round(aptitud * 1000000) / 1000000;
}

export function evaluarPoblacion(
  poblacion: Cromosoma[],
  datos: Datos,
  config: ConfigProblema,
): Individuo[] {
  const resultados = poblacion.map(c => ({
    cromosoma: c,
    resultado: simularRuta(c, datos, config),
  }));

  const rangos = calcularRangos(resultados.map(r => r.resultado));

  const evaluados: Individuo[] = resultados.map(({ cromosoma, resultado }) => ({
    cromosoma,
    aptitud: calcularAptitud(resultado, rangos, config.turno),
    resultado,
  }));

  evaluados.sort((a, b) => b.aptitud - a.aptitud);
  return evaluados;
}
