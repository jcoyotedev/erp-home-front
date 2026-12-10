import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CompraService } from '../services/compra.service';
import { Tercero } from '../models/tercero.model';
import { SidebarComponent } from '../components/sidebar/sidebar';
import { TopbarComponent } from '../components/topbar/topbar';
import { NotificacionService } from '../services/notificacion.service';

@Component({
  selector: 'app-frm-compras',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SidebarComponent, TopbarComponent],
  templateUrl: './frm-compras.component.html',
  styleUrls: ['./frm-compras.component.css']
})
export class FrmComprasComponent implements OnInit {

  isEditMode = false;
  compraId: number | null = null;
  tituloFormulario = 'Registrar Nueva Compra';

  compra = {
    fecha: '',
    serie: '',
    numeroFactura: '',
    numeroAutorizacion: '',
    proveedorId: null as number | null,
    nitProveedor: '',
    categoria: 'INTERNET',
    montoTotal: 0,
    iva: 0,
    montoSinIva: 0,
    fechaPago: '',
    estado: 'PENDIENTE',
    descripcion: ''
  };

  proveedores: Tercero[] = [];

  // Control del modal de nuevo proveedor
  mostrarModalProveedor = false;
  nuevoProveedor: Tercero = { nombre: '', nit: '', nombreComercial: '' };
  mensajeModalError = '';

  constructor(
    private compraService: CompraService, 
    private router: Router, 
    private route: ActivatedRoute, 
    private cdr: ChangeDetectorRef,
    private notif: NotificacionService
  ) {}

  ngOnInit(): void {
    this.cargarProveedoresParaInicio();

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.isEditMode = true;
        this.compraId = Number(idParam);
        this.tituloFormulario = 'Editar Compra';
        this.cargarDatosCompraParaEditar(this.compraId);
      } else {
        this.isEditMode = false;
        this.compraId = null;
        this.tituloFormulario = 'Registrar Nueva Compra';
        this.limpiarFormulario();
        const hoy = new Date().toISOString().split('T')[0];
        this.compra.fecha = hoy;
        this.cdr.detectChanges();
      }
    });
  }

  cargarProveedoresParaInicio(): void {
    this.compraService.listarProveedores().subscribe({
      next: (data) => {
        this.proveedores = data;
        if (this.isEditMode && this.compra.proveedorId) {
          this.onProveedorChange();
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar proveedores iniciales', err)
    });
  }

  cargarDatosCompraParaEditar(id: number): void {
    this.compraService.getCompraById(id).subscribe({
      next: (data: any) => {
        this.compra.fecha = data.fecha || '';
        this.compra.serie = data.serie || '';
        this.compra.numeroFactura = data.numeroFactura || '';
        this.compra.numeroAutorizacion = data.numeroAutorizacion || '';
        this.compra.proveedorId = data.proveedor?.id ? Number(data.proveedor.id) : null;
        this.compra.nitProveedor = data.proveedor?.nit || '';
        this.compra.categoria = data.categoria || 'INTERNET';
        this.compra.montoTotal = data.montoTotal || 0;
        this.compra.iva = data.iva || 0;
        this.compra.montoSinIva = data.montoSinIva || 0;
        this.compra.fechaPago = data.fechaPago || '';
        this.compra.estado = data.estado || 'PENDIENTE';
        this.compra.descripcion = data.descripcion || '';

        this.onProveedorChange();
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar la compra para editar', err)
    });
  }

  onProveedorChange(): void {
    const proveedorSeleccionado = this.proveedores.find(p => p.id === Number(this.compra.proveedorId));
    if (proveedorSeleccionado) {
      this.compra.nitProveedor = proveedorSeleccionado.nit;
    } else {
      this.compra.nitProveedor = '';
    }
  }

  onEstadoChange(): void {
    if (this.compra.estado !== 'PAGADA') {
      this.compra.fechaPago = '';
    }
  }

  onMontoTotalChange(): void {
    const total = Number(this.compra.montoTotal) || 0;
    if (total > 0) {
      const montoSinIvaCalc = total / 1.12;
      const ivaCalc = total - montoSinIvaCalc;
      this.compra.montoSinIva = Number(montoSinIvaCalc.toFixed(2));
      this.compra.iva = Number(ivaCalc.toFixed(2));
    } else {
      this.compra.montoSinIva = 0;
      this.compra.iva = 0;
    }
  }

  abrirModalProveedor(): void {
    this.nuevoProveedor = { nombre: '', nit: '', nombreComercial: '' };
    this.mensajeModalError = '';
    this.mostrarModalProveedor = true;
    this.cdr.detectChanges();
  }

  cerrarModalProveedor(): void {
    this.mostrarModalProveedor = false;
    this.cdr.detectChanges();
  }

  guardarNuevoProveedor(): void {
    if (!this.nuevoProveedor.nombre || !this.nuevoProveedor.nit || !this.nuevoProveedor.nombreComercial) {
      this.mensajeModalError = 'Todos los campos obligatorios del proveedor son requeridos.';
      return;
    }

    this.compraService.crearProveedor(this.nuevoProveedor).subscribe({
      next: (proveedorCreado) => {
        this.proveedores.push(proveedorCreado);
        this.compra.proveedorId = proveedorCreado.id ?? null;
        this.compra.nitProveedor = proveedorCreado.nit;
        this.mostrarModalProveedor = false;
        this.notif.exito('Proveedor agregado');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensajeModalError = err.error || 'Error al registrar el proveedor (NIT duplicado).';
      }
    });
  }

  guardarCompra(): void {
    if (!this.compra.fecha || !this.compra.serie || !this.compra.numeroFactura || 
        !this.compra.numeroAutorizacion || !this.compra.proveedorId || !this.compra.montoTotal) {
      this.notif.aviso('Por favor complete todos los campos obligatorios marcados con (*).');
      return;
    }

    if (this.compra.estado === 'PAGADA' && !this.compra.fechaPago) {
      this.notif.aviso('Si el estado es PAGADA, la Fecha de Pago es obligatoria.');
      return;
    }

    if (this.compra.estado === 'PAGADA' && this.compra.fechaPago < this.compra.fecha) {
      this.notif.aviso('La Fecha de Pago no puede ser anterior a la Fecha de la factura.');
      return;
    }

    const payload = {
      id: this.compraId,
      fecha: this.compra.fecha,
      serie: this.compra.serie,
      numeroFactura: this.compra.numeroFactura,
      numeroAutorizacion: this.compra.numeroAutorizacion,
      proveedor: { id: Number(this.compra.proveedorId) },
      categoria: this.compra.categoria,
      montoTotal: this.compra.montoTotal,
      iva: this.compra.iva,
      montoSinIva: this.compra.montoSinIva,
      fechaPago: this.compra.estado === 'PAGADA' ? this.compra.fechaPago : null,
      estado: this.compra.estado,
      descripcion: this.compra.descripcion
    };

    if (this.isEditMode && this.compraId) {
      this.compraService.actualizarCompra(this.compraId, payload).subscribe({
        next: () => {
          this.notif.exito('¡Compra actualizada exitosamente!');
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.notif.error('Error al actualizar compra: ' + (typeof err.error === 'string' ? err.error : 'Verifique los datos'));
        }
      });
    } else {
      this.compraService.registrarCompra(payload as any).subscribe({
        next: () => {
          this.notif.exito('¡Compra registrada exitosamente!');
          this.limpiarFormulario();
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.notif.error('Error al registrar compra: ' + (typeof err.error === 'string' ? err.error : 'Verifique los datos'));
        }
      });
    }
  }

  limpiarFormulario(): void {
    this.compra.serie = '';
    this.compra.numeroFactura = '';
    this.compra.numeroAutorizacion = '';
    this.compra.proveedorId = null;
    this.compra.nitProveedor = '';
    this.compra.montoTotal = 0;
    this.compra.iva = 0;
    this.compra.montoSinIva = 0;
    this.compra.fechaPago = '';
    this.compra.estado = 'PENDIENTE';
    this.compra.descripcion = '';
  }

  irVentas(): void {
    this.router.navigate(['/ventas']);
  }
}
