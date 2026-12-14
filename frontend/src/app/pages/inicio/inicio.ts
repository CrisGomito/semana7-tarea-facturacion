import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Empresa } from '../../interfaces/empresa';
import { FacturaResumen } from '../../interfaces/factura-resumen';
import { FacturasService } from '../../services/facturas';

@Component({
  selector: 'app-inicio',
  imports: [CommonModule, RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio implements OnInit {
  private readonly facturasService = inject(FacturasService);

  empresa = signal<Empresa | null>(null);
  facturas = signal<FacturaResumen[]>([]);
  totalClientes = signal(0);
  totalProductos = signal(0);
  cargando = signal(true);
  error = signal<string | null>(null);

  montoTotalFacturado = computed(() =>
    this.facturas().reduce((sum, f) => sum + Number(f.total || 0), 0)
  );

  ngOnInit(): void {
    this.facturasService.listarEmpresas().subscribe({
      next: (empresas) => this.empresa.set(empresas[0] ?? null),
      error: () => this.error.set('No se pudo conectar con la API en http://localhost:8000/api.php'),
    });

    this.facturasService.listarFacturas().subscribe({
      next: (lista) => {
        this.facturas.set(lista);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('Verifique que el servidor PHP esté activo en http://localhost:8000.');
        this.cargando.set(false);
      },
    });

    this.facturasService.listarClientes().subscribe({
      next: (clientes) => this.totalClientes.set(clientes.length),
    });

    this.facturasService.listarProductos().subscribe({
      next: (productos) => this.totalProductos.set(productos.length),
    });
  }
}
