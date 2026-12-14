import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Cliente } from '../../interfaces/cliente';
import { FacturasService } from '../../services/facturas';

@Component({
  selector: 'app-clientes',
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css',
})
export class Clientes implements OnInit {
  private readonly facturasService = inject(FacturasService);

  clientes = signal<Cliente[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  error = signal<string | null>(null);

  clientesFiltrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    if (!q) return this.clientes();
    return this.clientes().filter(
      (c) =>
        c.razon_social.toLowerCase().includes(q) ||
        c.identificacion.toLowerCase().includes(q) ||
        (c.correo ?? '').toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.facturasService.listarClientes().subscribe({
      next: (datos) => {
        this.clientes.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado de clientes desde la API.');
        this.cargando.set(false);
      },
    });
  }
}
