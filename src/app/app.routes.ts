import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { DashboardComponent } from './components/dashboard/dashboard';
import { FrmComprasComponent } from './frm-compras/frm-compras.component';
import { FrmVentasComponent } from './frm-ventas/frm-ventas.component';
import { FrmProveedoresComponent } from './frm-proveedores/frm-proveedores';
import { FrmClientesComponent } from './frm-clientes/frm-clientes';
import { FrmHistorialUsuariosComponent } from './frm-historial-usuarios/frm-historial-usuarios';
import { FrmGestionUsuariosComponent } from './frm-gestion-usuarios/frm-gestion-usuarios';
import { roleGuard } from './guards/role.guard';

const ADMIN = 'ADMINISTRADOR';
const FACTURA = 'FACTURA';
const OPERADOR = 'OPERADOR';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },

  { path: 'dashboard', component: DashboardComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN, FACTURA] } },

  { path: 'compras', component: FrmComprasComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN] } },
  { path: 'compras/:id', component: FrmComprasComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN] } },

  { path: 'ventas', component: FrmVentasComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN, FACTURA] } },
  { path: 'ventas/:id', component: FrmVentasComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN, FACTURA] } },

  { path: 'proveedores', component: FrmProveedoresComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN, OPERADOR] } },
  { path: 'clientes', component: FrmClientesComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN, OPERADOR, FACTURA] } },

  { path: 'historial-usuarios', component: FrmHistorialUsuariosComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN] } },
  { path: 'gestion-usuarios', component: FrmGestionUsuariosComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN] } },
  { path: 'gestion-usuarios/:id', component: FrmGestionUsuariosComponent,
    canActivate: [roleGuard], data: { roles: [ADMIN] } },

  { path: '**', redirectTo: 'login' }
];