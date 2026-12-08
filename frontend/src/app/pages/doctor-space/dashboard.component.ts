import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Appointment, Doctor } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { errorMessage } from '../../core/utils';
import { AppointmentCardComponent } from '../../shared/appointment-card.component';
import { AvatarComponent } from '../../shared/avatar.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { IconComponent } from '../../shared/icon.component';

type Tab = 'today' | 'upcoming' | 'history';

@Component({
  selector: 'app-doctor-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, IconComponent, AvatarComponent, AppointmentCardComponent, ConfirmDialogComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <p class="muted date-line">{{ today | date: 'EEEE d MMMM yyyy' }}</p>
          <h1>Bonjour Dr. {{ auth.user()?.lastName }}</h1>
          <p>Voici l'activité de votre cabinet.</p>
        </div>
        <div class="row">
          <a routerLink="/doctor/availability" class="btn btn-primary"><app-icon name="calendar-plus" [size]="16" /> Ajouter des disponibilités</a>
        </div>
      </div>

      @if (profileMissing()) {
        <div class="alert alert-warning" style="margin-bottom: 20px">
          <app-icon name="info" [size]="18" />
          <span>Votre profil médecin est en cours de création (événement RabbitMQ). <button class="link" (click)="load()">Actualiser</button></span>
        </div>
      }

      <div class="grid grid-4" style="margin-bottom: 28px">
        <div class="card stat-card">
          <span class="stat-icon"><app-icon name="calendar" [size]="22" /></span>
          <div><div class="stat-value">{{ todayList().length }}</div><div class="stat-label">Aujourd'hui</div></div>
        </div>
        <div class="card stat-card">
          <span class="stat-icon" style="background: var(--success-bg); color: var(--success)"><app-icon name="calendar-check" [size]="22" /></span>
          <div><div class="stat-value">{{ upcoming().length }}</div><div class="stat-label">À venir</div></div>
        </div>
        <div class="card stat-card">
          <span class="stat-icon" style="background: var(--info-bg); color: var(--info)"><app-icon name="users" [size]="22" /></span>
          <div><div class="stat-value">{{ patientsCount() }}</div><div class="stat-label">Patients distincts</div></div>
        </div>
        <div class="card stat-card">
          <span class="stat-icon" style="background: var(--warning-bg); color: var(--warning)"><app-icon name="clock" [size]="22" /></span>
          <div><div class="stat-value">{{ profile()?.availableSlots ?? '—' }}</div><div class="stat-label">Créneaux libres</div></div>
        </div>
      </div>

      <div class="layout">
        <section>
          <div class="tabs" role="tablist">
            <button class="tab" [class.active]="tab() === 'today'" (click)="tab.set('today')">Aujourd'hui <span class="count">{{ todayList().length }}</span></button>
            <button class="tab" [class.active]="tab() === 'upcoming'" (click)="tab.set('upcoming')">À venir <span class="count">{{ upcoming().length }}</span></button>
            <button class="tab" [class.active]="tab() === 'history'" (click)="tab.set('history')">Historique <span class="count">{{ history().length }}</span></button>
          </div>

          @if (loading()) {
            <div class="stack">@for (i of [1, 2, 3]; track i) { <div class="skeleton" style="height: 112px"></div> }</div>
          } @else if (error()) {
            <div class="card empty-state">
              <span class="empty-icon"><app-icon name="alert" [size]="24" /></span>
              <h3>Chargement impossible</h3>
              <p>{{ error() }}</p>
              <button class="btn btn-secondary" (click)="load()">Réessayer</button>
            </div>
          } @else {
            <div class="stack">
              @for (a of visible(); track a.id) {
                <app-appointment-card [appointment]="a" viewer="DOCTOR" (cancel)="toCancel.set($event)" (complete)="complete($event)" />
              } @empty {
                <div class="card empty-state">
                  <span class="empty-icon"><app-icon name="calendar" [size]="24" /></span>
                  <h3>{{ tab() === 'today' ? "Aucun rendez-vous aujourd'hui" : tab() === 'upcoming' ? 'Aucun rendez-vous à venir' : 'Historique vide' }}</h3>
                  <p>Les réservations de vos patients apparaissent ici automatiquement.</p>
                  @if (tab() !== 'history') {
                    <a routerLink="/doctor/availability" class="btn btn-secondary">Gérer mes disponibilités</a>
                  }
                </div>
              }
            </div>
          }
        </section>

        <aside class="stack">
          @if (profile(); as p) {
            <div class="card card-pad profile">
              <div class="row">
                <app-avatar [name]="p.fullName" size="lg" />
                <div>
                  <div class="strong">Dr. {{ p.fullName }}</div>
                  <div class="muted small">{{ p.specialty }} · {{ p.city || 'Ville non renseignée' }}</div>
                </div>
              </div>
              <div class="divider"></div>
              <div class="kv"><span>Tarif</span><b>{{ p.consultationFee ?? '—' }} DT</b></div>
              <div class="kv"><span>Prochain créneau libre</span><b>{{ p.nextAvailable ? (p.nextAvailable | date: 'EEE d MMM, HH:mm') : 'Aucun' }}</b></div>
              <div class="row" style="margin-top: 16px">
                <a routerLink="/doctor/profile" class="btn btn-secondary btn-sm"><app-icon name="edit" [size]="14" /> Modifier</a>
                <a [routerLink]="['/doctors', p.id]" class="btn btn-ghost btn-sm">Voir ma page publique</a>
              </div>
            </div>
          }
          <div class="card card-pad">
            <h3 style="margin-bottom: 12px">Prochain patient</h3>
            @if (nextAppt(); as n) {
              <div class="row">
                <app-avatar [name]="n.patientName" />
                <div>
                  <div class="strong">{{ n.patientName }}</div>
                  <div class="muted small cap">{{ n.startTime | date: "EEEE d MMM 'à' HH:mm" }}</div>
                </div>
              </div>
              @if (n.reason) { <p class="small muted" style="margin-top: 10px">« {{ n.reason }} »</p> }
            } @else {
              <p class="muted small">Aucun rendez-vous planifié.</p>
            }
          </div>
        </aside>
      </div>
    </div>

    @if (toCancel(); as a) {
      <app-confirm-dialog
        title="Annuler ce rendez-vous ?"
        [message]="'Le rendez-vous de ' + a.patientName + ' sera annulé. Le patient sera notifié et le créneau redeviendra disponible.'"
        confirmLabel="Annuler le rendez-vous"
        cancelLabel="Garder"
        [danger]="true"
        [busy]="busy()"
        (confirmed)="confirmCancel(a)"
        (cancelled)="toCancel.set(null)" />
    }
  `,
  styles: `
    .date-line { text-transform: capitalize; font-size: 13px; margin-bottom: 4px; }
    .layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; align-items: start; }
    .kv { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; padding: 4px 0;
      span { color: var(--muted); } b { color: var(--ink); font-weight: 600; text-align: right; text-transform: capitalize; } }
    .cap { text-transform: capitalize; }
    .link { border: none; background: none; padding: 0; color: inherit; font: inherit; font-weight: 600; text-decoration: underline; cursor: pointer; }
    @media (max-width: 960px) { .layout { grid-template-columns: 1fr; } }
  `,
})
export class DoctorDashboardComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  protected auth = inject(AuthService);

  protected readonly today = new Date();
  protected readonly tab = signal<Tab>('today');
  protected readonly appointments = signal<Appointment[]>([]);
  protected readonly profile = signal<Doctor | null>(null);
  protected readonly profileMissing = signal(false);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly toCancel = signal<Appointment | null>(null);
  protected readonly busy = signal(false);

  protected readonly todayList = computed(() =>
    this.appointments()
      .filter((a) => a.status !== 'CANCELLED' && new Date(a.startTime).toDateString() === new Date().toDateString())
      .sort((a, b) => a.startTime.localeCompare(b.startTime)),
  );
  protected readonly upcoming = computed(() =>
    this.appointments()
      .filter((a) => a.status === 'CONFIRMED' && new Date(a.startTime) > new Date())
      .sort((a, b) => a.startTime.localeCompare(b.startTime)),
  );
  protected readonly history = computed(() =>
    this.appointments().filter((a) => a.status !== 'CONFIRMED' || new Date(a.startTime) <= new Date()),
  );
  protected readonly visible = computed(() =>
    this.tab() === 'today' ? this.todayList() : this.tab() === 'upcoming' ? this.upcoming() : this.history(),
  );
  protected readonly nextAppt = computed(() => this.upcoming()[0] ?? null);
  protected readonly patientsCount = computed(
    () => new Set(this.appointments().filter((a) => a.status !== 'CANCELLED').map((a) => a.patientEmail)).size,
  );

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.api.myDoctorProfile().subscribe({
      next: (p) => {
        this.profile.set(p);
        this.profileMissing.set(false);
      },
      error: (err) => this.profileMissing.set(err.status === 404),
    });
    this.api.myAppointments().subscribe({
      next: (list) => {
        this.appointments.set(list);
        this.loading.set(false);
        if (this.todayList().length === 0 && this.upcoming().length > 0) this.tab.set('upcoming');
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  complete(a: Appointment) {
    this.api.completeAppointment(a.id).subscribe({
      next: (updated) => {
        this.replace(updated);
        this.toast.success('Consultation terminée', `Le rendez-vous de ${a.patientName} est marqué comme terminé.`);
      },
      error: (err) => this.toast.error('Action impossible', errorMessage(err)),
    });
  }

  confirmCancel(a: Appointment) {
    this.busy.set(true);
    this.api.cancelAppointment(a.id).subscribe({
      next: (updated) => {
        this.replace(updated);
        this.busy.set(false);
        this.toCancel.set(null);
        this.toast.success('Rendez-vous annulé', 'Le patient a été notifié.');
        // the slot is released asynchronously by doctor-service (RabbitMQ)
        setTimeout(() => this.api.myDoctorProfile().subscribe((p) => this.profile.set(p)), 1500);
      },
      error: (err) => {
        this.busy.set(false);
        this.toCancel.set(null);
        this.toast.error('Annulation impossible', errorMessage(err));
      },
    });
  }

  private replace(updated: Appointment) {
    this.appointments.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
  }
}
