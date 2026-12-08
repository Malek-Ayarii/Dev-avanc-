import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Appointment } from '../../core/models';
import { NotificationStore } from '../../core/notification.store';
import { ToastService } from '../../core/toast.service';
import { errorMessage } from '../../core/utils';
import { AppointmentCardComponent } from '../../shared/appointment-card.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { IconComponent } from '../../shared/icon.component';

type Tab = 'upcoming' | 'past' | 'cancelled';

@Component({
  selector: 'app-my-appointments',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, AppointmentCardComponent, ConfirmDialogComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <h1>Mes rendez-vous</h1>
          <p>Bonjour {{ auth.user()?.firstName }}, retrouvez ici toutes vos consultations.</p>
        </div>
        <a routerLink="/doctors" class="btn btn-primary"><app-icon name="plus" [size]="16" /> Nouveau rendez-vous</a>
      </div>

      <div class="grid grid-3" style="margin-bottom: 28px">
        <div class="card stat-card">
          <span class="stat-icon"><app-icon name="calendar-check" [size]="22" /></span>
          <div><div class="stat-value">{{ upcoming().length }}</div><div class="stat-label">À venir</div></div>
        </div>
        <div class="card stat-card">
          <span class="stat-icon" style="background: var(--info-bg); color: var(--info)"><app-icon name="check-circle" [size]="22" /></span>
          <div><div class="stat-value">{{ past().length }}</div><div class="stat-label">Consultations passées</div></div>
        </div>
        <div class="card stat-card">
          <span class="stat-icon" style="background: var(--danger-bg); color: var(--danger)"><app-icon name="calendar-x" [size]="22" /></span>
          <div><div class="stat-value">{{ cancelled().length }}</div><div class="stat-label">Annulés</div></div>
        </div>
      </div>

      @if (next(); as n) {
        <div class="next-banner">
          <app-icon name="bell" [size]="18" />
          <span>Prochain rendez-vous : <b>Dr. {{ n.doctorName }}</b> le <b>{{ formatDate(n.startTime) }}</b></span>
        </div>
      }

      <div class="tabs" role="tablist">
        <button class="tab" role="tab" [class.active]="tab() === 'upcoming'" (click)="tab.set('upcoming')">
          À venir <span class="count">{{ upcoming().length }}</span>
        </button>
        <button class="tab" role="tab" [class.active]="tab() === 'past'" (click)="tab.set('past')">
          Passés <span class="count">{{ past().length }}</span>
        </button>
        <button class="tab" role="tab" [class.active]="tab() === 'cancelled'" (click)="tab.set('cancelled')">
          Annulés <span class="count">{{ cancelled().length }}</span>
        </button>
      </div>

      @if (loading()) {
        <div class="stack">
          @for (i of [1, 2, 3]; track i) { <div class="skeleton" style="height: 112px"></div> }
        </div>
      } @else if (error()) {
        <div class="card empty-state">
          <span class="empty-icon"><app-icon name="alert" [size]="24" /></span>
          <h3>Impossible de charger vos rendez-vous</h3>
          <p>{{ error() }}</p>
          <button class="btn btn-secondary" (click)="load()">Réessayer</button>
        </div>
      } @else {
        <div class="stack">
          @for (a of visible(); track a.id) {
            <app-appointment-card [appointment]="a" viewer="PATIENT" (cancel)="toCancel.set($event)" />
          } @empty {
            <div class="card empty-state">
              <span class="empty-icon"><app-icon name="calendar" [size]="24" /></span>
              @switch (tab()) {
                @case ('upcoming') {
                  <h3>Aucun rendez-vous à venir</h3>
                  <p>Trouvez un médecin et réservez votre prochaine consultation en quelques clics.</p>
                  <a routerLink="/doctors" class="btn btn-primary">Trouver un médecin</a>
                }
                @case ('past') {
                  <h3>Aucune consultation passée</h3>
                  <p>Vos consultations terminées apparaîtront ici.</p>
                }
                @case ('cancelled') {
                  <h3>Aucun rendez-vous annulé</h3>
                  <p>Les rendez-vous que vous annulez apparaîtront ici.</p>
                }
              }
            </div>
          }
        </div>
      }
    </div>

    @if (toCancel(); as a) {
      <app-confirm-dialog
        title="Annuler ce rendez-vous ?"
        [message]="'Votre rendez-vous avec Dr. ' + a.doctorName + ' du ' + formatDate(a.startTime) + ' sera annulé et le créneau libéré. Le médecin sera notifié.'"
        confirmLabel="Annuler le rendez-vous"
        cancelLabel="Garder"
        [danger]="true"
        [busy]="cancelling()"
        (confirmed)="confirmCancel(a)"
        (cancelled)="toCancel.set(null)" />
    }
  `,
  styles: `
    .next-banner {
      display: flex; align-items: center; gap: 10px; margin-bottom: 20px; padding: 14px 18px;
      border-radius: 12px; background: var(--primary-50); color: var(--primary-700); font-size: 14px;
      b { font-weight: 600; }
    }
  `,
})
export class MyAppointmentsComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private notifications = inject(NotificationStore);
  protected auth = inject(AuthService);

  protected readonly tab = signal<Tab>('upcoming');
  protected readonly appointments = signal<Appointment[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly toCancel = signal<Appointment | null>(null);
  protected readonly cancelling = signal(false);

  protected readonly upcoming = computed(() =>
    this.appointments()
      .filter((a) => a.status === 'CONFIRMED' && new Date(a.startTime) > new Date())
      .sort((a, b) => a.startTime.localeCompare(b.startTime)),
  );
  protected readonly past = computed(() =>
    this.appointments().filter(
      (a) => a.status === 'COMPLETED' || (a.status === 'CONFIRMED' && new Date(a.startTime) <= new Date()),
    ),
  );
  protected readonly cancelled = computed(() => this.appointments().filter((a) => a.status === 'CANCELLED'));
  protected readonly next = computed(() => this.upcoming()[0] ?? null);
  protected readonly visible = computed(() =>
    this.tab() === 'upcoming' ? this.upcoming() : this.tab() === 'past' ? this.past() : this.cancelled(),
  );

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.api.myAppointments().subscribe({
      next: (list) => {
        this.appointments.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  confirmCancel(a: Appointment) {
    this.cancelling.set(true);
    this.api.cancelAppointment(a.id).subscribe({
      next: (updated) => {
        this.appointments.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
        this.cancelling.set(false);
        this.toCancel.set(null);
        this.toast.success('Rendez-vous annulé', 'Le créneau a été libéré et le médecin notifié.');
        setTimeout(() => this.notifications.refreshCount(), 1500);
      },
      error: (err) => {
        this.cancelling.set(false);
        this.toCancel.set(null);
        this.toast.error('Annulation impossible', errorMessage(err));
      },
    });
  }

  formatDate(iso: string) {
    return new Date(iso).toLocaleString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
