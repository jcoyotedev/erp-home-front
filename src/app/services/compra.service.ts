import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Compra } from '../models/compra.model';
import { Tercero } from '../models/tercero.model';

@Injectable({
  providedIn: 'root'
})
export class CompraService {
  private apiCompras = 'http://localhost:8080/api/compras';
  private apiProveedores = 'http://localhost:8080/api/proveedores';

  constructor(private http: HttpClient) {}

  //compras
  listarCompras(): Observable<Compra[]> {
    return this.http.get<Compra[]>(this.apiCompras);
  }

  registrarCompra(compra: Compra): Observable<Compra> {
    return this.http.post<Compra>(this.apiCompras, compra);
  }

  getCompraById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiCompras}/${id}`);
  }

  actualizarCompra(id: number, compra: any): Observable<any> {
    return this.http.put<any>(`${this.apiCompras}/${id}`, compra);
  }

  eliminarCompra(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiCompras}/${id}`);
  }

  //proveedores
  listarProveedores(): Observable<Tercero[]> {
    return this.http.get<Tercero[]>(this.apiProveedores);
  }

  crearProveedor(proveedor: Tercero): Observable<Tercero> {
    return this.http.post<Tercero>(this.apiProveedores, proveedor);
  }


  actualizarProveedor(id: number, proveedor: Tercero): Observable<Tercero> {
    return this.http.put<Tercero>(`${this.apiProveedores}/${id}`, proveedor);
  }

  eliminarProveedor(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiProveedores}/${id}`);
  }
}