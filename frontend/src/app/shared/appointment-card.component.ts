import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Appointment } from '../core/models';
import { AvatarComponent } from './avatar.component';
import { IconComponent } from './icon.component';
import { StatusBadgeComponent } from './status-badge.component';

/** One appointment, seen either by the patient (shows the doctor) or by the doctor (shows the patient). */
@Component({
  selector: 'app-appointment-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, IconComponent, AvatarComponent, StatusBadgeComponent],
  template: `
    @let a = appointment();
    <article class="appt card" [class.muted-card]="a.status !== 'CONFIRMED'">
      <div class="date-block" [class.today]="isToday()">
        <span class="m">{{ a.startTime | date: 'MMM' }}</span>
        <span class="d">{{ a.startTime | date: 'd' }}</span>
        <span class="w">{{ a.startTime | date: 'EEE' }}</span>
      </div>

      <div class="body">
        <div class="who">
          <app-avatar [name]="viewer() === 'PATIENT' ? a.doctorName : a.patientName" size="sm" />
          @if (viewer() === 'PATIENT') {
            <a class="name" [routerLink]="['/doctors', a.doctorId]">Dr. {{ a.doctorName }}</a>
            <span class="muted small">· {{ a.specialty }}</span>
          } @else {
            <span class="name">{{ a.patientName }}</span>
            <span class="muted small">· {{ a.patientEmail }}</span>
          }
        </div>
        <div class="when">
          <span><app-icon name="clock" [size]="14" /> {{ a.startTime | date: 'HH:mm' }} – {{ a.endTime | date: 'HH:mm' }}</span>
          <span class="muted"><app-icon name="calendar" [size]="14" /> {{ a.startTime | date: 'EEEE d MMMM yyyy' }}</span>
        </div>
        @if (a.reason) {
          <p class="reason"><app-icon name="file-text" [size]="14" /> {{ a.reason }}</p>
        }
      </div>

      <div class="side">
        <app-status-badge [status]="a.status" />
        @if (a.status === 'CONFIRMED' && isFuture()) {
          <div class="actions">
            @if (viewer() === 'DOCTOR' && isToday()) {
              <button class="btn btn-secondary btn-sm" (click)="complete.emit(a)">
                <app-icon name="check" [size]="14" /> Terminé
              </button>
            }
            <button class="btn btn-danger-outline btn-sm" (click)="cancel.emit(a)">Annuler</button>
          </div>
        } @else if (a.status === 'CONFIRMED' && viewer() === 'DOCTOR') {
          <button class="btn btn-secondary btn-sm" (click)="complete.emit(a)">
            <app-icon name="check" [size]="14" /> Marquer terminé
          </button>
        }
      </div>
    </article>
  `,
  styles: `
    .appt { display: flex; gap: 20px; align-items: center; padding: 18px 20px; }
    .muted-card { background: var(--surface-2); }
    .muted-card .date-block { background: #eef2f6; color: var(--muted); }
    .date-block {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      width: 68px; height: 76px; flex-shrink: 0; border-radius: 12px;
      background: var(--primary-50); color: var(--primary); line-height: 1.1;
      .m { font-size: 12px; font-weight: 600; text-transform: uppercase; }
      .d { font-size: 26px; font-weight: 700; }
      .w { font-size: 11px; text-transform: capitalize; }
      &.today { background: var(--primary); color: #fff; }
    }
    .body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
    .who { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .name { font-weight: 600; color: var(--ink); }
    .when { display: flex; gap: 16px; flex-wrap: wrap; font-size: 14px; }
    .when span, .reason { display: inline-flex; align-items: center; gap: 6px; }
    .when span:first-child { font-weight: 600; color: var(--ink); }
    .when .muted { text-transform: capitalize; }
    .reason { font-size: 13px; color: var(--muted); }
    .side { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
    .actions { display: flex; gap: 8px; }
    @media (max-width: 640px) {
      .appt { flex-wrap: wrap; }
      .side { flex-direction: row; align-items: center; width: 100%; justify-content: space-between; }
    }
  `,
})
export class AppointmentCardComponent {
  readonly appointment = input.required<Appointment>();
  readonly viewer = input<'PATIENT' | 'DOCTOR'>('PATIENT');
  readonly cancel = output<Appointment>();
  readonly complete = output<Appointment>();

  protected readonly isFuture = computed(() => new Date(this.appointment().startTime) > new Date());
  protected readonly isToday = computed(() => {
    const d = new Date(this.appointment().startTime);
    return d.toDateString() === new Date().toDateString();
  });
}
