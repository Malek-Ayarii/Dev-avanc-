import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<Toast[]>([]);

  success(title: string, message?: string) { this.push('success', title, message); }
  error(title: string, message?: string) { this.push('error', title, message, 6000); }
  info(title: string, message?: string) { this.push('info', title, message); }
  warning(title: string, message?: string) { this.push('warning', title, message); }

  dismiss(id: number) {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private push(kind: ToastKind, title: string, message?: string, duration = 4000) {
    const id = this.nextId++;
    this.toasts.update((list) => [...list.slice(-3), { id, kind, title, message }]);
    setTimeout(() => this.dismiss(id), duration);
  }
}
