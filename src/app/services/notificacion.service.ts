import { Injectable } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';

@Injectable({ providedIn: 'root' })
export class NotificacionService {
  constructor(private mensajes: MessageService, private confirmacion: ConfirmationService) {}

  exito(detalle: string, titulo = 'Listo') {
    this.mensajes.add({ severity: 'success', summary: titulo, detail: detalle, life: 3500 });
  }
  error(detalle: string, titulo = 'Error') {
    this.mensajes.add({ severity: 'error', summary: titulo, detail: detalle, life: 5000 });
  }
  aviso(detalle: string, titulo = 'Atención') {
    this.mensajes.add({ severity: 'warn', summary: titulo, detail: detalle, life: 4000 });
  }

  confirmar(op: { titulo?: string; mensaje: string; textoAceptar?: string; peligro?: boolean; aceptar: () => void }) {
    this.confirmacion.confirm({
      header: op.titulo ?? 'Confirmar acción',
      message: op.mensaje,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: op.textoAceptar ?? 'Aceptar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: op.peligro ? 'p-button-danger' : '',
      rejectButtonStyleClass: 'p-button-secondary p-button-text',
      accept: op.aceptar
    });
  }
}
