import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { VentaService } from '../services/venta.service';
import { AuthService } from '../services/auth';
import { Tercero } from '../models/tercero.model';
import { SidebarComponent } from '../components/sidebar/sidebar';
import { TopbarComponent } from '../components/topbar/topbar';
import { NotificacionService } from '../services/notificacion.service';

@Component({
  selector: 'app-frm-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, TopbarComponent],
  templateUrl: './frm-ventas.component.html',
  styleUrls: ['./frm-ventas.component.css']
})
export class FrmVentasComponent implements OnInit {

  isEditMode = false;
  ventaId: number | null = null;
  tituloFormulario = 'Registrar Nueva Venta';

  venta = {
    fecha: '',
    serie: '',
    numeroFactura: '',
    numeroAutorizacion: '',
    clienteId: null as number | null,
    nitCliente: '',
    categoria: 'VENTA DE PRODUCTOS',
    montoTotal: 0,
    iva: 0,
    montoSinIva: 0,
    fechaCobro: '',
    estado: 'PENDIENTE',
    descripcion: ''
  };

  clientes: Tercero[] = [];

  // Control del modal de nuevo cliente con nombreComercial incluido
  mostrarModalCliente = false;
  nuevoCliente: Tercero = { nombre: '', nit: '', nombreComercial: '' };
  mensajeModalError = '';

  constructor(
    private ventaService: VentaService, 
    private authService: AuthService,
    private router: Router, 
    private route: ActivatedRoute, 
    private cdr: ChangeDetectorRef,
    private notif: NotificacionService
  ) {}

  get rol(): string { return this.authService.rol; }
  puede(...roles: string[]): boolean { return this.authService.puede(...roles); }

  ngOnInit(): void {
    this.cargarClientesParaInicio();

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.isEditMode = true;
        this.ventaId = Number(idParam);
        this.tituloFormulario = 'Editar Venta';
        this.cargarDatosVentaParaEditar(this.ventaId);
      } else {
        this.isEditMode = false;
        this.ventaId = null;
        this.tituloFormulario = 'Registrar Nueva Venta';
        this.limpiarFormulario();
        const hoy = new Date().toISOString().split('T')[0];
        this.venta.fecha = hoy;
        this.cdr.detectChanges();
      }
    });
  }

  cargarClientesParaInicio(): void {
    this.ventaService.listarClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        if (this.isEditMode && this.venta.clienteId) {
          this.onClienteChange();
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar clientes iniciales', err)
    });
  }

  cargarClientes(): void {
    this.ventaService.listarClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        if (this.isEditMode) {
          this.onClienteChange();
        }
      },
      error: (err) => console.error('Error al cargar clientes', err)
    });
  }

  cargarDatosVentaParaEditar(id: number): void {
    this.ventaService.getVentaById(id).subscribe({
      next: (data: any) => {
        this.venta.fecha = data.fecha || '';
        this.venta.serie = data.serie || '';
        this.venta.numeroFactura = data.numeroFactura || '';
        this.venta.numeroAutorizacion = data.numeroAutorizacion || '';
        this.venta.clienteId = data.cliente?.id ? Number(data.cliente.id) : null;
        this.venta.nitCliente = data.cliente?.nit || '';
        this.venta.categoria = data.categoria || 'VENTA DE PRODUCTOS';
        this.venta.montoTotal = data.montoTotal || 0;
        this.venta.iva = data.iva || 0;
        this.venta.montoSinIva = data.montoSinIva || 0;
        this.venta.fechaCobro = data.fechaCobro || '';
        this.venta.estado = data.estado || 'PENDIENTE';
        this.venta.descripcion = data.descripcion || '';

        this.onClienteChange();
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar la venta para editar', err)
    });
  }

  onClienteChange(): void {
    const clienteSeleccionado = this.clientes.find(c => c.id === Number(this.venta.clienteId));
    if (clienteSeleccionado) {
      this.venta.nitCliente = clienteSeleccionado.nit;
    } else {
      this.venta.nitCliente = '';
    }
  }

  onEstadoChange(): void {
    if (this.venta.estado !== 'COBRADA') {
      this.venta.fechaCobro = '';
    }
  }

  onMontoTotalChange(): void {
    const total = Number(this.venta.montoTotal) || 0;
    if (total > 0) {
      const montoSinIvaCalc = total / 1.12;
      const ivaCalc = total - montoSinIvaCalc;
      this.venta.montoSinIva = Number(montoSinIvaCalc.toFixed(2));
      this.venta.iva = Number(ivaCalc.toFixed(2));
    } else {
      this.venta.montoSinIva = 0;
      this.venta.iva = 0;
    }
  }

  abrirModalCliente(): void {
    setTimeout(() => {
      this.nuevoCliente = { nombre: '', nit: '', nombreComercial: '' };
      this.mensajeModalError = '';
      this.mostrarModalCliente = true;
      this.cdr.detectChanges();
    }, 0);
  }

  cerrarModalCliente(): void {
    this.mostrarModalCliente = false;
    this.cdr.detectChanges();
  }

  guardarNuevoCliente(): void {
    if (!this.nuevoCliente.nombre || !this.nuevoCliente.nit || !this.nuevoCliente.nombreComercial) {
      this.mensajeModalError = 'Todos los campos obligatorios del cliente son requeridos.';
      this.cdr.detectChanges(); 
      return;
    }

    this.ventaService.crearCliente(this.nuevoCliente).subscribe({
      next: (clienteCreado) => {
        this.clientes.push(clienteCreado);
        this.venta.clienteId = clienteCreado.id ?? null;
        this.venta.nitCliente = clienteCreado.nit;
        this.mostrarModalCliente = false;
        this.notif.exito('Cliente agregado');
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        this.mensajeModalError = err.error || 'Error al registrar el cliente (NIT duplicado).';
        this.cdr.detectChanges(); 
      }
    });
  }

  guardarVenta(): void {
    if (!this.venta.fecha || !this.venta.serie || !this.venta.numeroFactura || 
        !this.venta.numeroAutorizacion || !this.venta.clienteId || !this.venta.montoTotal) {
      this.notif.aviso('Por favor complete todos los campos obligatorios marcados con (*).');
      return;
    }

    if (this.venta.estado === 'COBRADA' && !this.venta.fechaCobro) {
      this.notif.aviso('Si el estado es COBRADA, la Fecha de Cobro es obligatoria.');
      return;
    }

    if (this.venta.estado === 'COBRADA' && this.venta.fechaCobro < this.venta.fecha) {
      this.notif.aviso('La Fecha de Cobro no puede ser anterior a la Fecha de la factura.');
      return;
    }

    const payload = {
      id: this.ventaId,
      fecha: this.venta.fecha,
      serie: this.venta.serie,
      numeroFactura: this.venta.numeroFactura,
      numeroAutorizacion: this.venta.numeroAutorizacion,
      cliente: { id: Number(this.venta.clienteId) },
      categoria: this.venta.categoria,
      montoTotal: this.venta.montoTotal,
      iva: this.venta.iva,
      montoSinIva: this.venta.montoSinIva,
      fechaCobro: this.venta.estado === 'COBRADA' ? this.venta.fechaCobro : null,
      estado: this.venta.estado,
      descripcion: this.venta.descripcion
    };

    if (this.isEditMode && this.ventaId) {
      this.ventaService.actualizarVenta(this.ventaId, payload).subscribe({
        next: () => {
          this.notif.exito('¡Venta actualizada exitosamente!');
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.notif.error('Error al actualizar venta: ' + (typeof err.error === 'string' ? err.error : 'Verifique los datos'));
        }
      });
    } else {
      this.ventaService.registrarVenta(payload as any).subscribe({
        next: () => {
          this.notif.exito('¡Venta registrada exitosamente!');
          this.limpiarFormulario();
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.notif.error('Error al registrar venta: ' + (typeof err.error === 'string' ? err.error : 'Verifique los datos'));
        }
      });
    }
  }

  limpiarFormulario(): void {
    this.venta.serie = '';
    this.venta.numeroFactura = '';
    this.venta.numeroAutorizacion = '';
    this.venta.clienteId = null;
    this.venta.nitCliente = '';
    this.venta.montoTotal = 0;
    this.venta.iva = 0;
    this.venta.montoSinIva = 0;
    this.venta.fechaCobro = '';
    this.venta.estado = 'PENDIENTE';
    this.venta.descripcion = '';
  }

    irDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  irCompras(): void {
    this.router.navigate(['/compras']);
  }
}