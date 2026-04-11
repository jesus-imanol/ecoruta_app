export type Deposito = {
  id: number;
  x: number;
  y: number;
  nombre: string;
};

export type Contenedor = {
  id: number;
  x: number;
  y: number;
  demanda: number;
};

export type Datos = {
  deposito: Deposito;
  contenedores: Contenedor[];
  matriz: number[][];
  n: number;
  demandaTotal: number;
};

export type Cromosoma = {
  secuencia: number[];
  umbralCarga: number;
};

export type ConfigProblema = {
  Qmax: number;
  rendimiento: number;
  costoKm: number;
  precioCombustible: number;
  velocidadPromedio: number;
  tiempoServicio: number;
  tiempoDescarga: number;
  turno: number;
  numVehiculos: number;
};

export type ConfigEscenario = {
  nombre: string;
  nIndividuos: number;
  nIndividuosMax: number;
  nGeneraciones: number;
  pCruza: number;
  pMutacionIndividuo: number;
  pMutacionSwap: number;
  pMutacionInversion: number;
  pMutacionUmbral: number;
};

export type Parada = {
  j: number;
  nodo: number;
  nombre: string;
  demanda: number;
  Q_j: number;
  d_j: number;
  t_j: number;
  F_j: number;
};

export type Subruta = {
  vehiculo: number;
  paradas: Parada[];
};

export type ResultadoSimulacion = {
  paradas: Parada[];
  subrutas: Subruta[];
  D_total: number;
  T_total: number;
  C_op: number;
  E_carga: number;
  R: number;
  cargasRetorno: number[];
  secuenciaOriginal: number[];
  umbralCarga: number;
};

export type Individuo = {
  cromosoma: Cromosoma;
  aptitud: number;
  resultado: ResultadoSimulacion;
};

export type Historial = {
  mejorAptitud: number[];
  peorAptitud: number[];
  promedioAptitud: number[];
  mejorD: number[];
  mejorT: number[];
  mejorC: number[];
  mejorE: number[];
};
