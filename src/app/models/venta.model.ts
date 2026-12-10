import { Tercero } from './tercero.model';

export interface Venta{
    id?: number;
    fecha: string;
    serie: string;
    numeroFactura: string;
    numeroAutorizacion: string;
    cliente: Tercero;
    categoria: string;
    montoTotal: number;
    iva?: number;
    montoSinIva?: number;
    fechaCobro?: string | null;
    estado: 'COBRADA' | 'PENDIENTE';
    descripcion: string;
}