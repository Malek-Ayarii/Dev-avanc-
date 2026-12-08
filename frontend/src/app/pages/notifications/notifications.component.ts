import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NotificationStore } from '../../core/notification.store';
import { AppNotification } from '../../core/models';
import { timeAgo } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-notifications',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, IconComponent],
  template: `
    <div class="container page narrow">
      <div class="page-header">
        <div>
          <h1>Notifications</h1>
          <p>Confirmations et annulations de rendez-vous, envoyées automatiquement.</p>
        </div>
        <button class="btn btn-secondary" (click)="store.markAllRead()" [disabled]="store.unread() === 0">
          <app-icon name="check" [size]="16" /> Tout marquer comme lu
        </button>
      </div>

      <div class="tabs">
        <button class="tab" [class.active]="filter() === 'all'" (click)="filter.set('all')">
          Toutes <span class="count">{{ store.items().length }}</span>
        </button>
        <button class="tab" [class.active]="filter() === 'unread'" (click)="filter.set('unread')">
          Non lues <span class="count">{{ store.unread() }}</span>
        </button>
      </div>

      <div class="card list">
        @if (store.loading() && store.items().length === 0) {
          @for (i of [1, 2, 3]; track i) {
            <div class="item"><div class="skeleton" style="height: 56px; flex: 1"></div></div>
          }
        } @else {
          @for (n of visible(); track n.id) {
            <button class="item" [class.unread]="!n.read" (click)="store.markRead(n)">
              <span class="icon" [class]="n.type"><app-icon [name]="icon(n)" [size]="18" /></span>
              <span class="text">
                <span class="title">{{ n.title }}</span>
                <span class="msg">{{ n.message }}</span>
                <span class="time" [title]="n.createdAt | date: 'medium'">{{ timeAgo(n.createdAt) }}</span>
              </span>
              @if (!n.read) { <span class="dot" aria-label="Non lue"></span> }
            </button>
          } @empty {
            <div class="empty-state">
              <span class="empty-icon"><app-icon name="inbox" [size]="24" /></span>
              <h3>{{ filter() === 'unread' ? 'Tout est lu' : 'Aucune notification' }}</h3>
              <p>Vous serez notifié ici à chaque création ou annulation de rendez-vous.</p>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: `
    .narrow { max-width: 820px; }
    .list { overflow: hidden; }
    .item {
      display: flex; gap: 14px; align-items: flex-start; width: 100%; padding: 16px 20px;
      border: none; border-bottom: 1px solid var(--border); background: none; text-align: left; cursor: pointer; font: inherit;
      &:last-child { border-bottom: none; }
      &:hover { background: var(--surface-2); }
      &.unread { background: #f4fafb; }
    }
    .icon {
      display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; flex-shrink: 0;
      border-radius: 10px; background: var(--success-bg); color: var(--success);
      &.APPOINTMENT_CANCELLED { background: var(--danger-bg); color: var(--danger); }
      &.WELCOME { background: var(--primary-50); color: var(--primary); }
    }
    .text { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .title { font-weight: 600; color: var(--ink); }
    .msg { font-size: 14px; color: var(--text); }
    .time { font-size: 12px; color: var(--subtle); margin-top: 2px; }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--primary); margin-top: 6px; flex-shrink: 0; }
  `,
})
export class NotificationsComponent {
  protected store = inject(NotificationStore);
  protected readonly filter = signal<'all' | 'unread'>('all');
  protected readonly timeAgo = timeAgo;
  protected readonly visible = computed(() =>
    this.filter() === 'unread' ? this.store.items().filter((n) => !n.read) : this.store.items(),
  );

  constructor() {
    this.store.load();
  }

  icon(n: AppNotification) {
    return n.type === 'APPOINTMENT_CANCELLED' ? 'calendar-x' : n.type === 'WELCOME' ? 'heart' : 'calendar-check';
  }
}
