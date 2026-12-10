import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Venta } from '../models/venta.model';
import { Tercero } from '../models/tercero.model';

@Injectable({
  providedIn: 'root'
})
export class VentaService {
  private apiventas = 'http://localhost:8080/api/ventas';
  private apiClientes = 'http://localhost:8080/api/clientes';

  constructor(private http: HttpClient) {}

  listarVentas(): Observable<Venta[]> {
    return this.http.get<Venta[]>(this.apiventas);
  }

  getVentaById(id: number): Observable<Venta> {
    return this.http.get<Venta>(`${this.apiventas}/${id}`);
  }

  registrarVenta(venta: Venta): Observable<Venta> {
    return this.http.post<Venta>(this.apiventas, venta);
  }

  actualizarVenta(id: number, venta: any): Observable<any> {
    return this.http.put<any>(`${this.apiventas}/${id}`, venta);
  }

  eliminarVenta(id: number): Observable<any> {
    return this.http.delete(`${this.apiventas}/${id}`);
  }

  //clientes
  listarClientes(): Observable<Tercero[]> {
    return this.http.get<Tercero[]>(this.apiClientes);
  }

  crearCliente(cliente: Tercero): Observable<Tercero> {
    return this.http.post<Tercero>(this.apiClientes, cliente);
  }


  actualizarCliente(id: number, cliente: Tercero): Observable<Tercero> {
    return this.http.put<Tercero>(`${this.apiClientes}/${id}`, cliente);
  }

  
  eliminarCliente(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiClientes}/${id}`);
  }
}