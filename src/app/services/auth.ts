import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth/login';

  constructor(private http: HttpClient) {}

  login(credentials: { username: string; password: string }): Observable<any> {
    return this.http.post<any>(this.apiUrl, credentials).pipe(
      tap(resp => {
        if (resp.token) localStorage.setItem('token', resp.token);
        localStorage.setItem('username', resp.username || credentials.username);
      })
    );
  }

  logout(): void {
    localStorage.clear();
  }

  private get payload(): any | null {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    } catch {
      return null;
    }
  }

  get estaLogueado(): boolean {
    const p = this.payload;
    return !!p && (!p.exp || p.exp * 1000 > Date.now());
  }

  get rol(): string {
    return this.estaLogueado ? String(this.payload.role || '').toUpperCase() : '';
  }

  get nombreUsuario(): string {
    return localStorage.getItem('username') || '';
  }

  puede(...roles: string[]): boolean {
    return roles.includes(this.rol);
  }

  get rutaInicio(): string {
    if (this.rol === 'OPERADOR') return '/proveedores';
    if (this.rol === 'FACTURA') return '/ventas';
    return '/dashboard';
  }
}