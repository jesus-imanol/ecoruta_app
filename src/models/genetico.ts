import type { Cromosoma, Datos, ConfigProblema, ConfigEscenario, Individuo, Historial } from "./types";
import { evaluarPoblacion } from "./fitness";

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function gauss(mean: number, std: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z0 * std;
}

function shuffle<T>(arr: T[]): T[] {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function generarIndividuo(nContenedores: number): Cromosoma {
  const secuencia = shuffle(Array.from({ length: nContenedores }, (_, i) => i + 1));
  const umbralCarga = Math.round(randomFloat(0.5, 1.0) * 10000) / 10000;
  return { secuencia, umbralCarga };
}

export function generarPoblacion(n: number, nContenedores: number): Cromosoma[] {
  return Array.from({ length: n }, () => generarIndividuo(nContenedores));
}

export function generarParejas(
  poblacion: Cromosoma[],
  pCruza: number,
  datos: Datos,
  config: ConfigProblema,
): [Cromosoma, Cromosoma][] {
  const evaluada = evaluarPoblacion(poblacion, datos, config);
  const ordenada = evaluada.map(e => e.cromosoma);

  const mitad = Math.floor(ordenada.length / 2);
  const bloque1 = ordenada.slice(0, mitad);
  const bloque2 = ordenada.slice(mitad);

  const parejas: [Cromosoma, Cromosoma][] = [];

  if (bloque1.length > 0 && bloque2.length > 0) {
    if (Math.random() < pCruza) {
      parejas.push([bloque1[bloque1.length - 1], bloque2[bloque2.length - 1]]);
    }
  }

  const limite = Math.min(bloque1.length - 1, bloque2.length - 1);
  for (let i = 0; i < limite; i++) {
    if (Math.random() < pCruza) {
      parejas.push([bloque1[i], bloque2[i]]);
    }
  }

  return parejas;
}

export function cruzaOX(padre1: Cromosoma, padre2: Cromosoma): [Cromosoma, Cromosoma] {
  const sec1 = padre1.secuencia;
  const sec2 = padre2.secuencia;
  const n = sec1.length;

  const punto1 = randomInt(0, n - 2);
  const punto2 = randomInt(punto1 + 1, n - 1);

  const hijo1Sec: (number | null)[] = Array(n).fill(null);
  for (let i = punto1; i <= punto2; i++) hijo1Sec[i] = sec1[i];
  const segmento1 = new Set(sec1.slice(punto1, punto2 + 1));

  let pos = (punto2 + 1) % n;
  for (const gen of sec2) {
    if (!segmento1.has(gen)) {
      while (hijo1Sec[pos] !== null) pos = (pos + 1) % n;
      hijo1Sec[pos] = gen;
      pos = (pos + 1) % n;
    }
  }

  const hijo2Sec: (number | null)[] = Array(n).fill(null);
  for (let i = punto1; i <= punto2; i++) hijo2Sec[i] = sec2[i];
  const segmento2 = new Set(sec2.slice(punto1, punto2 + 1));

  pos = (punto2 + 1) % n;
  for (const gen of sec1) {
    if (!segmento2.has(gen)) {
      while (hijo2Sec[pos] !== null) pos = (pos + 1) % n;
      hijo2Sec[pos] = gen;
      pos = (pos + 1) % n;
    }
  }

  const uc1 = padre1.umbralCarga;
  const uc2 = padre2.umbralCarga;
  const uc1Hijo = Math.min(1.0, Math.max(0.5, (uc1 + uc2) / 2 + gauss(0, 0.02)));
  const uc2Hijo = Math.min(1.0, Math.max(0.5, (uc1 + uc2) / 2 + gauss(0, 0.02)));

  return [
    { secuencia: hijo1Sec as number[], umbralCarga: Math.round(uc1Hijo * 10000) / 10000 },
    { secuencia: hijo2Sec as number[], umbralCarga: Math.round(uc2Hijo * 10000) / 10000 },
  ];
}

export function mutacionSwap(secuencia: number[]): number[] {
  const sec = [...secuencia];
  const i = randomInt(0, sec.length - 1);
  let j = randomInt(0, sec.length - 1);
  while (j === i) j = randomInt(0, sec.length - 1);
  [sec[i], sec[j]] = [sec[j], sec[i]];
  return sec;
}

export function mutacionInversion(secuencia: number[]): number[] {
  const sec = [...secuencia];
  const i = randomInt(0, sec.length - 2);
  const j = randomInt(i + 1, sec.length - 1);
  const segmento = sec.slice(i, j + 1).reverse();
  for (let k = 0; k < segmento.length; k++) sec[i + k] = segmento[k];
  return sec;
}

export function mutacionUmbral(umbral: number): number {
  const nuevo = umbral + gauss(0, 0.05);
  return Math.round(Math.min(1.0, Math.max(0.5, nuevo)) * 10000) / 10000;
}

export function generarHijos(
  parejas: [Cromosoma, Cromosoma][],
  pMutInd: number,
  pMutSwap: number,
  pMutInv: number,
  pMutUmb: number,
): Cromosoma[] {
  const hijos: Cromosoma[] = [];
  for (const [p1, p2] of parejas) {
    const [h1, h2] = cruzaOX(p1, p2);

    if (Math.random() < pMutInd) {
      if (Math.random() < pMutSwap) h1.secuencia = mutacionSwap(h1.secuencia);
      if (Math.random() < pMutInv) h1.secuencia = mutacionInversion(h1.secuencia);
      if (Math.random() < pMutUmb) h1.umbralCarga = mutacionUmbral(h1.umbralCarga);
    }
    if (Math.random() < pMutInd) {
      if (Math.random() < pMutSwap) h2.secuencia = mutacionSwap(h2.secuencia);
      if (Math.random() < pMutInv) h2.secuencia = mutacionInversion(h2.secuencia);
      if (Math.random() < pMutUmb) h2.umbralCarga = mutacionUmbral(h2.umbralCarga);
    }

    hijos.push(h1, h2);
  }
  return hijos;
}

export function poda(evaluada: Individuo[], nMax: number): Cromosoma[] {
  return evaluada.slice(0, nMax).map(e => ({
    secuencia: [...e.cromosoma.secuencia],
    umbralCarga: e.cromosoma.umbralCarga,
  }));
}

export type PasoEvolucion = {
  generacion: number;
  historial: Historial;
  mejor: Individuo;
  poblacionActual: Cromosoma[];
  terminado: boolean;
};

export function* ejecutarEvolucionStep(
  poblacionInicial: Cromosoma[],
  datos: Datos,
  config: ConfigProblema,
  escenario: ConfigEscenario,
): Generator<PasoEvolucion, void, unknown> {
  let poblacion = poblacionInicial;

  const historial: Historial = {
    mejorAptitud: [],
    peorAptitud: [],
    promedioAptitud: [],
    mejorD: [],
    mejorT: [],
    mejorC: [],
    mejorE: [],
  };

  const evaluada = evaluarPoblacion(poblacion, datos, config);
  const mejor = evaluada[0];
  const peor = evaluada[evaluada.length - 1];
  const promedio = evaluada.reduce((acc, e) => acc + e.aptitud, 0) / evaluada.length;

  historial.mejorAptitud.push(mejor.aptitud);
  historial.peorAptitud.push(peor.aptitud);
  historial.promedioAptitud.push(promedio);
  historial.mejorD.push(mejor.resultado.D_total);
  historial.mejorT.push(mejor.resultado.T_total);
  historial.mejorC.push(mejor.resultado.C_op);
  historial.mejorE.push(mejor.resultado.E_carga);

  yield {
    generacion: 0,
    historial: { ...historial, mejorAptitud: [...historial.mejorAptitud], peorAptitud: [...historial.peorAptitud], promedioAptitud: [...historial.promedioAptitud], mejorD: [...historial.mejorD], mejorT: [...historial.mejorT], mejorC: [...historial.mejorC], mejorE: [...historial.mejorE] },
    mejor,
    poblacionActual: poblacion,
    terminado: false,
  };

  for (let gen = 0; gen < escenario.nGeneraciones; gen++) {
    const parejas = generarParejas(poblacion, escenario.pCruza, datos, config);
    const hijos = generarHijos(
      parejas,
      escenario.pMutacionIndividuo,
      escenario.pMutacionSwap,
      escenario.pMutacionInversion,
      escenario.pMutacionUmbral,
    );
    const poblacionTotal = [...poblacion, ...hijos];

    const totalEval = evaluarPoblacion(poblacionTotal, datos, config);
    const peorTotal = totalEval[totalEval.length - 1];

    poblacion = poda(totalEval, escenario.nIndividuosMax);

    const pobEval = evaluarPoblacion(poblacion, datos, config);
    const mejorGen = pobEval[0];
    const promedioGen = pobEval.reduce((acc, e) => acc + e.aptitud, 0) / pobEval.length;

    historial.mejorAptitud.push(mejorGen.aptitud);
    historial.peorAptitud.push(peorTotal.aptitud);
    historial.promedioAptitud.push(promedioGen);
    historial.mejorD.push(mejorGen.resultado.D_total);
    historial.mejorT.push(mejorGen.resultado.T_total);
    historial.mejorC.push(mejorGen.resultado.C_op);
    historial.mejorE.push(mejorGen.resultado.E_carga);

    yield {
      generacion: gen + 1,
      historial: { ...historial, mejorAptitud: [...historial.mejorAptitud], peorAptitud: [...historial.peorAptitud], promedioAptitud: [...historial.promedioAptitud], mejorD: [...historial.mejorD], mejorT: [...historial.mejorT], mejorC: [...historial.mejorC], mejorE: [...historial.mejorE] },
      mejor: mejorGen,
      poblacionActual: poblacion,
      terminado: gen + 1 === escenario.nGeneraciones,
    };
  }
}
