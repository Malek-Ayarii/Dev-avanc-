import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Appointment, Doctor, Slot } from '../../core/models';
import { NotificationStore } from '../../core/notification.store';
import { ToastService } from '../../core/toast.service';
import { addDays, errorMessage, isoDate, sameDay, startOfDay } from '../../core/utils';
import { AvatarComponent } from '../../shared/avatar.component';
import { IconComponent } from '../../shared/icon.component';

interface DayColumn {
  date: Date;
  slots: Slot[];
  isToday: boolean;
}

const DAYS_SHOWN = 5;

@Component({
  selector: 'app-doctor-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, DatePipe, IconComponent, AvatarComponent],
  host: { '(document:keydown.escape)': 'closeSuccess()' },
  templateUrl: './doctor-detail.component.html',
  styleUrl: './doctor-detail.component.scss',
})
export class DoctorDetailComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private notifications = inject(NotificationStore);
  protected auth = inject(AuthService);

  /** route param */
  readonly id = input.required<string>();

  protected readonly doctor = signal<Doctor | null>(null);
  protected readonly loadingDoctor = signal(true);
  protected readonly notFound = signal(false);

  protected readonly rangeStart = signal(startOfDay(new Date()));
  protected readonly slots = signal<Slot[]>([]);
  protected readonly loadingSlots = signal(false);

  protected readonly selected = signal<Slot | null>(null);
  protected reason = '';
  protected readonly booking = signal(false);
  protected readonly bookingError = signal<string | null>(null);
  protected readonly confirmed = signal<Appointment | null>(null);

  protected readonly canGoBack = computed(() => this.rangeStart() > startOfDay(new Date()));

  protected readonly columns = computed<DayColumn[]>(() => {
    const today = new Date();
    return Array.from({ length: DAYS_SHOWN }, (_, i) => {
      const date = addDays(this.rangeStart(), i);
      return {
        date,
        isToday: sameDay(date, today),
        slots: this.slots().filter((s) => sameDay(new Date(s.startTime), date)),
      };
    });
  });

  protected readonly rangeLabel = computed(() => {
    const end = addDays(this.rangeStart(), DAYS_SHOWN - 1);
    return { start: this.rangeStart(), end };
  });

  protected readonly totalInRange = computed(() => this.slots().length);

  ngOnInit() {
    const id = Number(this.id());
    this.api.doctor(id).subscribe({
      next: (d) => {
        this.doctor.set(d);
        this.loadingDoctor.set(false);
        // jump straight to the week of the next availability
        if (d.nextAvailable) {
          const next = startOfDay(new Date(d.nextAvailable));
          if (next > this.rangeStart()) this.rangeStart.set(next);
        }
        this.loadSlots();
      },
      error: () => {
        this.notFound.set(true);
        this.loadingDoctor.set(false);
      },
    });
  }

  loadSlots() {
    const d = this.doctor();
    if (!d) return;
    this.loadingSlots.set(true);
    const from = isoDate(this.rangeStart());
    const to = isoDate(addDays(this.rangeStart(), DAYS_SHOWN - 1));
    this.api.doctorSlots(d.id, from, to).subscribe({
      next: (s) => {
        this.slots.set(s);
        this.loadingSlots.set(false);
        const sel = this.selected();
        if (sel && !s.some((x) => x.id === sel.id)) this.selected.set(null);
      },
      error: () => this.loadingSlots.set(false),
    });
  }

  shift(direction: 1 | -1) {
    let next = addDays(this.rangeStart(), direction * DAYS_SHOWN);
    const today = startOfDay(new Date());
    if (next < today) next = today;
    this.rangeStart.set(next);
    this.loadSlots();
  }

  select(slot: Slot) {
    this.bookingError.set(null);
    this.selected.set(this.selected()?.id === slot.id ? null : slot);
  }

  book() {
    const slot = this.selected();
    if (!slot) return;
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.booking.set(true);
    this.bookingError.set(null);
    this.api.book(slot.id, this.reason.trim()).subscribe({
      next: (appt) => {
        this.booking.set(false);
        this.confirmed.set(appt);
        this.selected.set(null);
        this.reason = '';
        this.slots.update((list) => list.filter((s) => s.id !== slot.id));
        // notification-service receives the RabbitMQ event asynchronously
        setTimeout(() => this.notifications.refreshCount(), 1500);
      },
      error: (err) => {
        this.booking.set(false);
        const msg = errorMessage(err, 'La réservation a échoué.');
        this.bookingError.set(msg);
        this.toast.error('Réservation impossible', msg);
        this.loadSlots();
      },
    });
  }

  closeSuccess() {
    this.confirmed.set(null);
  }
}
