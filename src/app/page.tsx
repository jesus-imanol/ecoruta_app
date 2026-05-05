"use client";

import { useEcorutagenViewModel } from "@/viewmodels/useEcorutagenViewModel";
import { Header } from "@/views/Header";
import { MapaRuta } from "@/views/MapaRuta";
import { PanelControl } from "@/views/PanelControl";
import { PanelMetricas } from "@/views/PanelMetricas";
import { BarraCarga } from "@/views/BarraCarga";
import { GraficaEvolucion } from "@/views/GraficaEvolucion";

export default function Home() {
  const vm = useEcorutagenViewModel();

  return (
    <main className="min-h-screen p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
      <Header />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-8 lg:row-span-2 min-h-[500px]">
          <MapaRuta datos={vm.datos} mejor={vm.mejor} />
        </section>

        <section className="lg:col-span-4">
          <PanelControl
            estado={vm.estado}
            generacionActual={vm.generacionActual}
            totalGeneraciones={vm.escenario.nGeneraciones}
            escenarios={vm.escenarios}
            escenarioIdx={vm.escenarioIdx}
            onEscenarioChange={vm.setEscenarioIdx}
            onIniciar={vm.iniciar}
            onPausar={vm.pausar}
            onReanudar={vm.reanudar}
            onReiniciar={vm.reiniciar}
            velocidad={vm.velocidad}
            onVelocidadChange={vm.setVelocidad}
          />
        </section>

        <section className="lg:col-span-4">
          <PanelMetricas mejor={vm.mejor} generacion={vm.generacionActual} />
        </section>

        <section className="lg:col-span-8">
          <GraficaEvolucion historial={vm.historial} />
        </section>

        <section className="lg:col-span-4">
          <BarraCarga mejor={vm.mejor} config={vm.config} />
        </section>
      </div>

      <footer className="mt-8 text-center text-xs text-white/30">
        ECORUTAGEN · Castillo Avendaño Jesús Imanol · 8C · Universidad Politécnica de Chiapas
      </footer>
    </main>
  );
}
