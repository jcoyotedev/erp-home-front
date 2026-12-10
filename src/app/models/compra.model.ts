import { Tercero } from './tercero.model';

export interface Compra{
    id?: number;
    fecha: string;
    serie: string;
    numeroFactura: string;
    numeroAutorizacion: string;
    proveedor: Tercero;
    categoria: string;
    montoTotal: number;
    iva?: number;
    montoSinIva?: number;
    fechaPago?: string | null;
    estado: 'PAGADA' | 'PENDIENTE';
    descripcion?: string;
}