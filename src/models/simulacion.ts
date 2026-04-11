import type { Cromosoma, Datos, ConfigProblema, Parada, Subruta, ResultadoSimulacion } from "./types";

export function simularRuta(
  cromosoma: Cromosoma,
  datos: Datos,
  config: ConfigProblema,
): ResultadoSimulacion {
  const { secuencia, umbralCarga: Uc } = cromosoma;
  const { Qmax, rendimiento, costoKm, precioCombustible, velocidadPromedio, tiempoServicio, tiempoDescarga } = config;
  const { matriz, contenedores } = datos;

  const demandas: Record<number, number> = {};
  for (const c of contenedores) demandas[c.id] = c.demanda;

  let Q = 0;
  let dParcial = 0;
  let t = 0;
  let F = 0;
  let Dtotal = 0;

  let nodoActual = 0;
  let R = 0;
  const cargasRetorno: number[] = [];

  const paradas: Parada[] = [];
  const subrutas: Subruta[] = [];
  let subrutaActual: Subruta = { vehiculo: 1, paradas: [] };

  paradas.push({
    j: 0,
    nodo: 0,
    nombre: "Depósito",
    demanda: 0,
    Q_j: 0,
    d_j: 0,
    t_j: 0,
    F_j: 0,
  });

  for (const contenedorId of secuencia) {
    const demandaSiguiente = demandas[contenedorId];

    if (Q + demandaSiguiente > Qmax) {
      const distRetorno = matriz[nodoActual][0];
      const tTrasladoRet = (distRetorno / velocidadPromedio) * 60;

      Dtotal += distRetorno;
      t += tTrasladoRet + tiempoDescarga;
      F += distRetorno / rendimiento;

      cargasRetorno.push(Q);
      R += 1;

      const parada: Parada = {
        j: paradas.length,
        nodo: 0,
        nombre: "Depósito (descarga)",
        demanda: 0,
        Q_j: 0,
        d_j: 0,
        t_j: Math.round(t * 100) / 100,
        F_j: Math.round(F * 10000) / 10000,
      };
      paradas.push(parada);
      subrutaActual.paradas.push(parada);
      subrutas.push(subrutaActual);
      subrutaActual = { vehiculo: subrutas.length + 1, paradas: [] };

      Q = 0;
      dParcial = 0;
      nodoActual = 0;
    }

    const distTramo = matriz[nodoActual][contenedorId];
    const tTraslado = (distTramo / velocidadPromedio) * 60;

    Q += demandaSiguiente;
    dParcial += distTramo;
    Dtotal += distTramo;
    t += tTraslado + tiempoServicio;
    F += distTramo / rendimiento;

    nodoActual = contenedorId;

    const parada: Parada = {
      j: paradas.length,
      nodo: contenedorId,
      nombre: `C${contenedorId}`,
      demanda: demandaSiguiente,
      Q_j: Math.round(Q * 100) / 100,
      d_j: Math.round(dParcial * 10000) / 10000,
      t_j: Math.round(t * 100) / 100,
      F_j: Math.round(F * 10000) / 10000,
    };
    paradas.push(parada);
    subrutaActual.paradas.push(parada);

    if (Q >= Uc * Qmax) {
      const distRetorno = matriz[nodoActual][0];
      const tTrasladoRet = (distRetorno / velocidadPromedio) * 60;

      Dtotal += distRetorno;
      t += tTrasladoRet + tiempoDescarga;
      F += distRetorno / rendimiento;

      cargasRetorno.push(Q);
      R += 1;

      const paradaRetorno: Parada = {
        j: paradas.length,
        nodo: 0,
        nombre: "Depósito (descarga)",
        demanda: 0,
        Q_j: 0,
        d_j: 0,
        t_j: Math.round(t * 100) / 100,
        F_j: Math.round(F * 10000) / 10000,
      };
      paradas.push(paradaRetorno);
      subrutaActual.paradas.push(paradaRetorno);
      subrutas.push(subrutaActual);
      subrutaActual = { vehiculo: subrutas.length + 1, paradas: [] };

      Q = 0;
      dParcial = 0;
      nodoActual = 0;
    }
  }

  if (nodoActual !== 0) {
    const distRetorno = matriz[nodoActual][0];
    const tTrasladoRet = (distRetorno / velocidadPromedio) * 60;

    Dtotal += distRetorno;
    t += tTrasladoRet;
    F += distRetorno / rendimiento;

    if (Q > 0) {
      cargasRetorno.push(Q);
      R += 1;
    }

    const parada: Parada = {
      j: paradas.length,
      nodo: 0,
      nombre: "Depósito (final)",
      demanda: 0,
      Q_j: 0,
      d_j: 0,
      t_j: Math.round(t * 100) / 100,
      F_j: Math.round(F * 10000) / 10000,
    };
    paradas.push(parada);
    subrutaActual.paradas.push(parada);
    subrutas.push(subrutaActual);
  }

  const Dround = Math.round(Dtotal * 10000) / 10000;
  const Tround = Math.round(t * 100) / 100;
  const Cop = Math.round((costoKm * Dround + precioCombustible * (Dround / rendimiento)) * 100) / 100;

  let Ecarga = 0;
  if (R > 0) {
    const suma = cargasRetorno.reduce((acc, q) => acc + q / Qmax, 0);
    Ecarga = Math.round((suma / R) * 10000) / 10000;
  }

  return {
    paradas,
    subrutas,
    D_total: Dround,
    T_total: Tround,
    C_op: Cop,
    E_carga: Ecarga,
    R,
    cargasRetorno,
    secuenciaOriginal: secuencia,
    umbralCarga: Uc,
  };
}
