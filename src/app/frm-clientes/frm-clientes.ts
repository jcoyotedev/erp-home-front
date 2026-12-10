import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { VentaService } from '../services/venta.service';
import { Tercero } from '../models/tercero.model';
import { SidebarComponent } from '../components/sidebar/sidebar';
import { TopbarComponent } from '../components/topbar/topbar';
import { AuthService } from '../services/auth';
import { NotificacionService } from '../services/notificacion.service';

@Component({
  selector: 'app-frm-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, TopbarComponent],
  templateUrl: './frm-clientes.html',
  styleUrl: './frm-clientes.css'
})
export class FrmClientesComponent implements OnInit {
  clientes: Tercero[] = [];

  nuevoCliente: Tercero = {
    nit: '',
    nombre: '',
    nombreComercial: ''
  };

  // Control de estados del CRUD
  isEditMode = false;
  isViewMode = false;
  clienteSeleccionadoId: number | null = null;

  // Control de permisos por rol (Solo Administrador edita/elimina; Operador y Factura no)
  isAdmin = false;
  puedeGestionar = false;

  constructor(
    private ventaService: VentaService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private notif: NotificacionService
  ) {}

  ngOnInit(): void {
    this.verificarRolUsuario();
    this.cargarClientes();
  }

  verificarRolUsuario(): void {
    this.isAdmin = this.authService.puede('ADMINISTRADOR');
    this.puedeGestionar = this.authService.puede('ADMINISTRADOR', 'OPERADOR');
  }

  cargarClientes(): void {
    this.ventaService.listarClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar clientes', err)
    });
  }

  // Cargar datos en modo SOLO LECTURA 
  verCliente(cliente: Tercero): void {
    this.isViewMode = true;
    this.isEditMode = false;
    this.clienteSeleccionadoId = cliente.id ?? null;
    this.nuevoCliente = { ...cliente };
    this.cdr.detectChanges();
  }

  // Cargar datos en modo EDICIÓN (Lápiz - Solo Admin)
  editarCliente(cliente: Tercero): void {
    if (!this.puedeGestionar) return;
    this.isEditMode = true;
    this.isViewMode = false;
    this.clienteSeleccionadoId = cliente.id ?? null;
    this.nuevoCliente = { ...cliente };
    this.cdr.detectChanges();
  }

  guardarCliente(): void {
    if (this.isViewMode || !this.puedeGestionar) return;

    if (!this.nuevoCliente.nit || !this.nuevoCliente.nombre || !this.nuevoCliente.nombreComercial) {
      this.notif.aviso('Por favor complete todos los campos obligatorios (*).');
      return;
    }

    if (this.isEditMode && this.clienteSeleccionadoId) {
      // Actualizar registro existente
      this.ventaService.actualizarCliente(this.clienteSeleccionadoId, this.nuevoCliente).subscribe({
        next: () => {
          this.notif.exito('Registro actualizado');
          this.limpiarFormulario();
          this.cargarClientes();
        },
        error: (err) => {
          const mensaje = typeof err.error === 'string' ? err.error : 'El NIT ya está registrado en otro cliente';
          this.notif.error(mensaje);
        }
      });
    } else {
      // Crear nuevo registro
      this.ventaService.crearCliente(this.nuevoCliente).subscribe({
        next: () => {
          this.notif.exito('¡Cliente registrado exitosamente!');
          this.limpiarFormulario();
          this.cargarClientes();
        },
        error: (err) => {
          const mensaje = typeof err.error === 'string' ? err.error : 'El NIT ya está registrado';
          this.notif.error(mensaje);
        }
      });
    }
  }

  eliminarCliente(id?: number): void {
    if (!this.isAdmin || !id) return;

    this.notif.confirmar({
      titulo: 'Eliminar cliente',
      mensaje: '¿Está seguro de que desea eliminar este cliente?',
      textoAceptar: 'Eliminar',
      peligro: true,
      aceptar: () => {
        this.ventaService.eliminarCliente(id).subscribe({
          next: () => {
            this.notif.exito('Registro eliminado exitosamente');
            if (this.clienteSeleccionadoId === id) {
              this.limpiarFormulario();
            }
            this.cargarClientes();
          },
          error: (err) => {
            const mensaje = typeof err.error === 'string'
              ? err.error
              : 'No se puede eliminar el cliente porque tiene ventas asociadas.';
            this.notif.error(mensaje);
          }
        });
      }
    });
  }

  limpiarFormulario(): void {
    this.nuevoCliente = { nit: '', nombre: '', nombreComercial: '' };
    this.isEditMode = false;
    this.isViewMode = false;
    this.clienteSeleccionadoId = null;
    this.cdr.detectChanges();
  }

  irDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
