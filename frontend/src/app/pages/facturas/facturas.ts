import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Empresa } from '../../interfaces/empresa';
import { FacturaCompleta } from '../../interfaces/factura-completa';
import { FacturaResumen } from '../../interfaces/factura-resumen';
import { FacturasService } from '../../services/facturas';
import {
  formatearDinero,
  formatearFecha,
  generarReporteFacturaPDF,
} from '../../utils/factura-pdf';

@Component({
  selector: 'app-facturas',
  imports: [CommonModule, FormsModule],
  templateUrl: './facturas.html',
  styleUrl: './facturas.css',
})
export class Facturas implements OnInit {
  private readonly facService = inject(FacturasService);

  facturas = signal<FacturaResumen[]>([]);
  empresas = signal<Empresa[]>([]);
  facturaSeleccionada = signal<FacturaCompleta | null>(null);

  busqueda = signal('');
  estadoFiltro = signal('TODOS');
  cargandoLista = signal(true);
  cargandoDetalle = signal(false);
  generandoId = signal<number | null>(null);
  error = signal<string | null>(null);

  facturasFiltradas = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const estado = this.estadoFiltro();
    return this.facturas().filter((f) => {
      const coincideEstado = estado === 'TODOS' || f.estado.toUpperCase() === estado;
      if (!coincideEstado) return false;
      if (!q) return true;
      return (
        f.numero_factura.toLowerCase().includes(q) ||
        f.cliente.toLowerCase().includes(q) ||
        f.identificacion.toLowerCase().includes(q)
      );
    });
  });

  empresaActiva = computed(() => {
    const factura = this.facturaSeleccionada();
    if (!factura) return undefined;
    return this.empresas().find((e) => Number(e.id_empresa) === Number(factura.id_empresa));
  });

  porcentajeIvaActivo = computed(() => {
    const factura = this.facturaSeleccionada();
    if (!factura) return 0;
    const item = factura.detalles.find((d) => Number(d.porcentaje_iva) > 0);
    return Number(item?.porcentaje_iva ?? 0);
  });

  ngOnInit(): void {
    this.facService.listarEmpresas().subscribe({
      next: (datos) => this.empresas.set(datos),
    });

    this.facService.listarFacturas().subscribe({
      next: (lista) => {
        this.facturas.set(lista);
        this.cargandoLista.set(false);
        if (lista.length > 0) {
          this.verFactura(lista[0].id_factura);
        }
      },
      error: () => {
        this.error.set('No se logró cargar las facturas desde http://localhost:8000/api.php');
        this.cargandoLista.set(false);
      },
    });
  }

  verFactura(id: number): void {
    this.cargandoDetalle.set(true);
    this.error.set(null);
    this.facService.obtenerFactura(id).subscribe({
      next: (factura) => {
        this.facturaSeleccionada.set(factura);
        this.cargandoDetalle.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el detalle de la factura seleccionada.');
        this.cargandoDetalle.set(false);
      },
    });
  }

  descargarPDF(id: number): void {
    this.generandoId.set(id);
    this.facService.obtenerFactura(id).subscribe({
      next: (factura) => {
        const empresa = this.empresas().find(
          (e) => Number(e.id_empresa) === Number(factura.id_empresa)
        );
        generarReporteFacturaPDF(factura, empresa);
        this.generandoId.set(null);
      },
      error: () => {
        this.error.set('No se pudo generar el reporte PDF de la factura.');
        this.generandoId.set(null);
      },
    });
  }

  imprimir(): void {
    window.print();
  }

  dinero(valor: string | number | null | undefined): string {
    return formatearDinero(valor);
  }

  fecha(valor: string | null | undefined): string {
    return formatearFecha(valor);
  }

  codigoProducto(idProducto: number): string {
    return 'P' + String(idProducto).padStart(3, '0');
  }
}
