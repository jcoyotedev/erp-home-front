import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CompraService } from '../services/compra.service';
import { Tercero } from '../models/tercero.model';
import { SidebarComponent } from '../components/sidebar/sidebar';
import { TopbarComponent } from '../components/topbar/topbar';
import { AuthService } from '../services/auth';
import { NotificacionService } from '../services/notificacion.service';

@Component({
  selector: 'app-frm-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, TopbarComponent],
  templateUrl: './frm-proveedores.html',
  styleUrl: './frm-proveedores.css'
})
export class FrmProveedoresComponent implements OnInit {
  proveedores: Tercero[] = [];

  nuevoProveedor: Tercero = {
    nit: '',
    nombre: '',
    nombreComercial: ''
  };

  //control de estados del CRUD
  isEditMode = false;
  isViewMode = false;
  proveedorSeleccionadoId: number | null = null;

  //control de permisos por rol
  isAdmin = false;
  puedeGestionar = false;

  constructor(
    private compraService: CompraService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private notif: NotificacionService
  ) {}

  ngOnInit(): void {
    this.verificarRolUsuario();
    this.cargarProveedores();
  }

  verificarRolUsuario(): void {
    this.isAdmin = this.authService.puede('ADMINISTRADOR');
    this.puedeGestionar = this.authService.puede('ADMINISTRADOR', 'OPERADOR');
  }

  cargarProveedores(): void {
    this.compraService.listarProveedores().subscribe({
      next: (data) => {
        this.proveedores = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar proveedores', err)
    });
  }

  verProveedor(proveedor: Tercero): void {
    this.isViewMode = true;
    this.isEditMode = false;
    this.proveedorSeleccionadoId = proveedor.id ?? null;
    this.nuevoProveedor = { ...proveedor };
    this.cdr.detectChanges();
  }

  editarProveedor(proveedor: Tercero): void {
    if (!this.puedeGestionar) return;
    this.isEditMode = true;
    this.isViewMode = false;
    this.proveedorSeleccionadoId = proveedor.id ?? null;
    this.nuevoProveedor = { ...proveedor };
    this.cdr.detectChanges();
  }

  guardarProveedor(): void {
    if (this.isViewMode || !this.puedeGestionar) return;

    if (!this.nuevoProveedor.nit || !this.nuevoProveedor.nombre || !this.nuevoProveedor.nombreComercial) {
      this.notif.aviso('Por favor complete todos los campos obligatorios (*).');
      return;
    }

    if (this.isEditMode && this.proveedorSeleccionadoId) {
      //actualizar registro existente
      this.compraService.actualizarProveedor(this.proveedorSeleccionadoId, this.nuevoProveedor).subscribe({
        next: () => {
          this.notif.exito('Registro actualizado');
          this.limpiarFormulario();
          this.cargarProveedores();
        },
        error: (err) => {
          const mensaje = typeof err.error === 'string' ? err.error : 'El NIT ya está registrado en otro proveedor';
          this.notif.error(mensaje);
        }
      });
    } else {
      //crear nuevo registro
      this.compraService.crearProveedor(this.nuevoProveedor).subscribe({
        next: () => {
          this.notif.exito('¡Proveedor registrado exitosamente!');
          this.limpiarFormulario();
          this.cargarProveedores();
        },
        error: (err) => {
          const mensaje = typeof err.error === 'string' ? err.error : 'El NIT ya está registrado';
          this.notif.error(mensaje);
        }
      });
    }
  }

  eliminarProveedor(id?: number): void {
    if (!this.isAdmin || !id) return;

    this.notif.confirmar({
      titulo: 'Eliminar proveedor',
      mensaje: '¿Está seguro de que desea eliminar este proveedor?',
      textoAceptar: 'Eliminar',
      peligro: true,
      aceptar: () => {
        this.compraService.eliminarProveedor(id).subscribe({
          next: () => {
            this.notif.exito('Registro eliminado exitosamente');
            if (this.proveedorSeleccionadoId === id) {
              this.limpiarFormulario();
            }
            this.cargarProveedores();
          },
          error: (err) => {
            const mensaje = typeof err.error === 'string'
              ? err.error
              : 'No se puede eliminar el proveedor porque tiene compras asociadas.';
            this.notif.error(mensaje);
          }
        });
      }
    });
  }

  limpiarFormulario(): void {
    this.nuevoProveedor = { nit: '', nombre: '', nombreComercial: '' };
    this.isEditMode = false;
    this.isViewMode = false;
    this.proveedorSeleccionadoId = null;
    this.cdr.detectChanges();
  }

  irDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
