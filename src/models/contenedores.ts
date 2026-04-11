import type { Contenedor, Datos, Deposito, ConfigProblema, ConfigEscenario } from "./types";

export const DEPOSITO: Deposito = {
  id: 0,
  x: 0.0,
  y: 0.0,
  nombre: "Depósito Central",
};

export const CONTENEDORES: Contenedor[] = [
  { id: 1,  x:  2.1, y:  3.4, demanda: 450 },
  { id: 2,  x: -1.5, y:  4.2, demanda: 320 },
  { id: 3,  x:  3.8, y:  1.2, demanda: 680 },
  { id: 4,  x: -2.7, y: -1.8, demanda: 520 },
  { id: 5,  x:  4.5, y: -2.3, demanda: 390 },
  { id: 6,  x: -3.2, y:  2.6, demanda: 710 },
  { id: 7,  x:  1.0, y: -4.1, demanda: 280 },
  { id: 8,  x: -0.5, y:  5.0, demanda: 600 },
  { id: 9,  x:  3.3, y:  3.8, demanda: 430 },
  { id: 10, x: -4.0, y: -0.5, demanda: 550 },
  { id: 11, x:  5.2, y:  0.8, demanda: 370 },
  { id: 12, x: -1.8, y: -3.5, demanda: 640 },
  { id: 13, x:  0.7, y:  2.0, demanda: 480 },
  { id: 14, x: -3.5, y:  4.5, demanda: 310 },
  { id: 15, x:  2.8, y: -3.7, demanda: 590 },
  { id: 16, x: -0.3, y: -2.2, demanda: 420 },
  { id: 17, x:  4.0, y:  2.5, demanda: 530 },
  { id: 18, x: -2.0, y:  0.8, demanda: 360 },
  { id: 19, x:  1.5, y: -1.0, demanda: 470 },
  { id: 20, x: -4.5, y:  1.5, demanda: 650 },
];

function distanciaEuclidiana(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function calcularMatrizDistancias(deposito: Deposito, contenedores: Contenedor[]): number[][] {
  const nodos = [deposito, ...contenedores];
  const n = nodos.length;
  const matriz: number[][] = [];
  for (let i = 0; i < n; i++) {
    const fila: number[] = [];
    for (let j = 0; j < n; j++) {
      fila.push(distanciaEuclidiana(nodos[i], nodos[j]));
    }
    matriz.push(fila);
  }
  return matriz;
}

export function obtenerDatos(): Datos {
  const matriz = calcularMatrizDistancias(DEPOSITO, CONTENEDORES);
  const demandaTotal = CONTENEDORES.reduce((acc, c) => acc + c.demanda, 0);
  return {
    deposito: DEPOSITO,
    contenedores: CONTENEDORES,
    matriz,
    n: CONTENEDORES.length,
    demandaTotal,
  };
}

export const PROBLEMA: ConfigProblema = {
  Qmax: 8000,
  rendimiento: 3.5,
  costoKm: 4.5,
  precioCombustible: 25.0,
  velocidadPromedio: 30,
  tiempoServicio: 5,
  tiempoDescarga: 15,
  turno: 480,
  numVehiculos: 3,
};

export const ESCENARIOS: ConfigEscenario[] = [
  {
    nombre: "Conservador",
    nIndividuos: 50,
    nIndividuosMax: 10,
    nGeneraciones: 100,
    pCruza: 0.7,
    pMutacionIndividuo: 0.3,
    pMutacionSwap: 0.15,
    pMutacionInversion: 0.1,
    pMutacionUmbral: 0.1,
  },
  {
    nombre: "Agresivo",
    nIndividuos: 100,
    nIndividuosMax: 15,
    nGeneraciones: 200,
    pCruza: 0.85,
    pMutacionIndividuo: 0.5,
    pMutacionSwap: 0.2,
    pMutacionInversion: 0.15,
    pMutacionUmbral: 0.15,
  },
  {
    nombre: "Equilibrado",
    nIndividuos: 80,
    nIndividuosMax: 12,
    nGeneraciones: 150,
    pCruza: 0.8,
    pMutacionIndividuo: 0.4,
    pMutacionSwap: 0.18,
    pMutacionInversion: 0.12,
    pMutacionUmbral: 0.12,
  },
];
