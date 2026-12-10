import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { filter, Subscription, forkJoin, of, catchError } from 'rxjs';
import { CompraService } from '../../services/compra.service';
import { VentaService } from '../../services/venta.service';
import { AuthService } from '../../services/auth';
import { SidebarComponent } from '../sidebar/sidebar';
import { TopbarComponent } from '../topbar/topbar';
import { NotificacionService } from '../../services/notificacion.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SidebarComponent, TopbarComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  registros: any[] = [];
  private routerSubscription!: Subscription;

  constructor(
    private compraService: CompraService,
    private ventaService: VentaService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private notif: NotificacionService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();

    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.cargarDatos();
    });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  cargarDatos(): void {
    const esAdmin = this.rol === 'ADMINISTRADOR';

    forkJoin({
      compras: esAdmin
        ? this.compraService.listarCompras().pipe(catchError(() => of([])))
        : of([]),  
      ventas: this.ventaService.listarVentas().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        const compras = (res.compras || []).map((c: any) => ({
          id: c.id,
          fecha: c.fecha,
          serie: c.serie,
          numero: c.numeroFactura,
          proveedorCliente: c.proveedor?.nombre || 'Proveedor Desconocido',
          monto: c.montoTotal,
          estado: c.estado,
          tipo: 'COMPRA'
        }));

        const ventas = (res.ventas || []).map((v: any) => ({
          id: v.id,
          fecha: v.fecha,
          serie: v.serie,
          numero: v.numeroFactura,
          proveedorCliente: v.cliente?.nombre || 'Cliente Desconocido',
          monto: v.montoTotal,
          estado: v.estado,
          tipo: 'VENTA'
        }));

        this.registros = [...compras, ...ventas].sort((a, b) => {
          return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
        });
        this.cdr.detectChanges();
        console.log('Registros unificados en el dashboard:', this.registros);
      },
      error: (err) => {
        console.error('Error al cargar compras y ventas:', err);
      }
    });
  }

  eliminarRegistro(item: any): void {
    this.notif.confirmar({
      titulo: `Eliminar ${item.tipo.toLowerCase()}`,
      mensaje: `¿Estás seguro de eliminar este registro (${item.tipo} - Serie ${item.serie} No. ${item.numero})?`,
      textoAceptar: 'Eliminar',
      peligro: true,
      aceptar: () => {
        if (item.tipo === 'COMPRA') {
          this.compraService.eliminarCompra(item.id).subscribe({
            next: () => {
              this.notif.exito('Compra eliminada correctamente.');
              this.cargarDatos();
            },
            error: (err) => {
              console.error('Error al eliminar compra:', err);
              this.notif.error('No se pudo eliminar la compra.');
            }
          });
        } else if (item.tipo === 'VENTA') {
          this.ventaService.eliminarVenta(item.id).subscribe({
            next: () => {
              this.notif.exito('Venta eliminada correctamente.');
              this.cargarDatos();
            },
            error: (err) => {
              console.error('Error al eliminar venta:', err);
              this.notif.error('No se pudo eliminar la venta.');
            }
          });
        }
      }
    });
  }

  get rol(): string { return this.authService.rol; }
  puede(...roles: string[]): boolean { return this.authService.puede(...roles); }

  cerrarSesion() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
