import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Producto } from '../../interfaces/producto';
import { FacturasService } from '../../services/facturas';

@Component({
  selector: 'app-productos',
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos implements OnInit {
  private readonly facturasService = inject(FacturasService);

  productos = signal<Producto[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  error = signal<string | null>(null);

  productosFiltrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    if (!q) return this.productos();
    return this.productos().filter(
      (p) =>
        (p.nombre ?? '').toLowerCase().includes(q) ||
        (p.descripcion ?? '').toLowerCase().includes(q) ||
        (p.codigo ?? '').toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.facturasService.listarProductos().subscribe({
      next: (datos) => {
        this.productos.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el catálogo de productos desde la API.');
        this.cargando.set(false);
      },
    });
  }
}
