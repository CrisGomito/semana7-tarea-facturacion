import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Cliente } from '../interfaces/cliente';
import { Empresa } from '../interfaces/empresa';
import { FacturaCompleta } from '../interfaces/factura-completa';
import { FacturaResumen } from '../interfaces/factura-resumen';
import { Producto } from '../interfaces/producto';

@Injectable({
  providedIn: 'root',
})
export class FacturasService {
  private readonly ruta = 'http://localhost:8000/api.php';
  private readonly http = inject(HttpClient);

  listarEmpresas(): Observable<Empresa[]> {
    return this.http.get<Empresa[]>(`${this.ruta}?accion=listarEmpresas`);
  }

  listarClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.ruta}?accion=listarClientes`);
  }

  listarProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.ruta}?accion=listarProductos`);
  }

  listarFacturas(): Observable<FacturaResumen[]> {
    return this.http.get<FacturaResumen[]>(`${this.ruta}?accion=listarFacturas`);
  }

  obtenerFactura(id: number): Observable<FacturaCompleta> {
    return this.http.get<FacturaCompleta>(`${this.ruta}?accion=obtenerFactura&id=${id}`);
  }
}
