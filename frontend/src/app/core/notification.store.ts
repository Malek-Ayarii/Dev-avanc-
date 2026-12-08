import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { AppNotification } from './models';

/** Polls notification-service so the bell badge stays up to date. */
@Injectable({ providedIn: 'root' })
export class NotificationStore {
  private api = inject(ApiService);
  private timer: ReturnType<typeof setInterval> | null = null;

  readonly unread = signal(0);
  readonly items = signal<AppNotification[]>([]);
  readonly loading = signal(false);

  start() {
    if (this.timer) return;
    this.refreshCount();
    this.timer = setInterval(() => this.refreshCount(), 10000);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.unread.set(0);
    this.items.set([]);
  }

  refreshCount() {
    this.api.unreadCount().subscribe({
      next: (r) => {
        if (r.count !== this.unread()) this.load();
        this.unread.set(r.count);
      },
      error: () => {},
    });
  }

  load() {
    this.loading.set(true);
    this.api.notifications().subscribe({
      next: (list) => {
        this.items.set(list);
        this.unread.set(list.filter((n) => !n.read).length);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  markRead(n: AppNotification) {
    if (n.read) return;
    this.items.update((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    this.unread.update((c) => Math.max(0, c - 1));
    this.api.markRead(n.id).subscribe({ error: () => this.load() });
  }

  markAllRead() {
    this.items.update((list) => list.map((x) => ({ ...x, read: true })));
    this.unread.set(0);
    this.api.markAllRead().subscribe({ error: () => this.load() });
  }
}
