import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { SidebarComponent } from '../components/sidebar/sidebar';
import { TopbarComponent } from '../components/topbar/topbar';
import { NotificacionService } from '../services/notificacion.service';

@Component({
  selector: 'app-frm-historial-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, TopbarComponent],
  templateUrl: './frm-historial-usuarios.html',
  styleUrls: ['./frm-historial-usuarios.css']
})
export class FrmHistorialUsuariosComponent implements OnInit {
  usuarios: any[] = [];
  usuariosFiltrados: any[] = [];
  filtroBusqueda: string = '';

  constructor(
    private usuarioService: UsuarioService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private notif: NotificacionService
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.usuarioService.listarUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.usuariosFiltrados = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar usuarios', err)
    });
  }

  filtrarUsuarios(): void {
    const texto = this.filtroBusqueda.toLowerCase().trim();
    if (!texto) {
      this.usuariosFiltrados = this.usuarios;
    } else {
      this.usuariosFiltrados = this.usuarios.filter(u => 
        (u.nombreCompleto && u.nombreCompleto.toLowerCase().includes(texto)) ||
        (u.username && u.username.toLowerCase().includes(texto))
      );
    }
  }

  nuevoUsuario(): void {
    this.router.navigate(['/gestion-usuarios']);
  }

  verUsuario(id: number): void {
    this.router.navigate(['/gestion-usuarios', id], { queryParams: { modo: 'ver' } });
  }

  editarUsuario(id: number): void {
    this.router.navigate(['/gestion-usuarios', id]);
  }

  desactivarUsuario(u: any): void {
    this.notif.confirmar({
      titulo: 'Desactivar cuenta',
      mensaje: `¿Desactivar la cuenta de ${u.username}?`,
      textoAceptar: 'Desactivar',
      peligro: true,
      aceptar: () => {
        this.usuarioService.actualizarUsuario(u.id, { status: 'Inactivo' }).subscribe({
          next: () => {
            this.notif.exito('La cuenta quedó inactiva');
            this.cargarUsuarios();
          },
          error: (err) => this.notif.error(typeof err.error === 'string' ? err.error : 'No se pudo desactivar.')
        });
      }
    });
  }

  irDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
