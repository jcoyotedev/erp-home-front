import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { SidebarComponent } from '../components/sidebar/sidebar';
import { TopbarComponent } from '../components/topbar/topbar';
import { NotificacionService } from '../services/notificacion.service';

@Component({
  selector: 'app-frm-gestion-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, TopbarComponent],
  templateUrl: './frm-gestion-usuarios.html',
  styleUrls: ['./frm-gestion-usuarios.css']
})
export class FrmGestionUsuariosComponent implements OnInit {
  isEditMode = false;
  isViewMode = false;
  usuarioId: number | null = null;
  tituloFormulario = 'Gestión de Usuarios - ERP HOME';

  usuario = {
    nombreCompleto: '',
    username: '',
    password: '',
    role: '',
    status: 'Activo'
  };

  rolesDisponibles = ['Factura', 'Operador', 'Administrador'];

  constructor(
    private usuarioService: UsuarioService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private notif: NotificacionService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(qParams => {
      this.isViewMode = qParams.get('modo') === 'ver';
      if (this.isViewMode && this.usuarioId) {
        this.tituloFormulario = 'Detalle de Usuario';
      }
    });

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.isEditMode = true;
        this.usuarioId = Number(idParam);
        this.tituloFormulario = this.isViewMode ? 'Detalle de Usuario' : 'Editar Usuario';
        this.cargarDatosUsuario(this.usuarioId);
      } else {
        this.isEditMode = false;
        this.usuarioId = null;
        this.tituloFormulario = 'Crear Nueva Cuenta de Usuario';
        this.limpiarFormulario();
      }
    });
  }

  cargarDatosUsuario(id: number): void {
    this.usuarioService.getUsuarioById(id).subscribe({
      next: (data) => {
        this.usuario.nombreCompleto = data.nombreCompleto || '';
        this.usuario.username = data.username || '';
        this.usuario.role = data.role
          ? data.role.charAt(0).toUpperCase() + data.role.slice(1).toLowerCase()
          : '';
        this.usuario.status = data.status || 'Activo';
        this.usuario.password = '';
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar usuario para editar', err)
    });
  }

  guardarUsuario(): void {
    if (this.isViewMode) return;

    if (!this.usuario.username || !this.usuario.role) {
      this.notif.aviso('El nombre de usuario y la asignación de rol son obligatorios.');
      return;
    }

    if (!this.isEditMode && (!this.usuario.password || this.usuario.password.length < 8)) {
      this.notif.aviso('La contraseña es obligatoria y debe tener al menos 8 caracteres.');
      return;
    }

    if (this.isEditMode && this.usuario.password && this.usuario.password.length < 8) {
      this.notif.aviso('Si va a actualizar la contraseña, esta debe tener al menos 8 caracteres.');
      return;
    }

    const payload = { ...this.usuario };
    if (this.isEditMode && !payload.password) {
      delete (payload as any).password;
    }

    if (this.isEditMode && this.usuarioId) {
      this.usuarioService.actualizarUsuario(this.usuarioId, payload).subscribe({
        next: () => {
          this.notif.exito('¡Usuario actualizado!');
          this.router.navigate(['/historial-usuarios']);
        },
        error: (err) => this.notif.error('Error al actualizar: ' + (typeof err.error === 'string' ? err.error : 'Verifique los datos'))
      });
    } else {
      this.usuarioService.crearUsuario(payload).subscribe({
        next: () => {
          this.notif.exito('¡Usuario creado exitosamente!');
          this.router.navigate(['/historial-usuarios']);
        },
        error: (err) => {
          const mensajeError = typeof err.error === 'string' ? err.error : 'No se pudo crear el usuario';
          this.notif.error('Error al crear usuario: ' + mensajeError);
        }
      });
    }
  }

  limpiarFormulario(): void {
    if (this.isEditMode && this.usuarioId) {
      this.cargarDatosUsuario(this.usuarioId);
      return;
    }
    this.usuario = {
      nombreCompleto: '',
      username: '',
      password: '',
      role: '',
      status: 'Activo'
    };
    this.cdr.detectChanges();
  }

  salir(): void {
    this.router.navigate(['/historial-usuarios']);
  }
}
