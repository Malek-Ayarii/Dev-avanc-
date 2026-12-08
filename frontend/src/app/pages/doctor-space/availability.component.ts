import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Slot } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { addDays, errorMessage, isoDate, sameDay, startOfDay, startOfWeek } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-availability',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DatePipe, IconComponent],
  templateUrl: './availability.component.html',
  styleUrl: './availability.component.scss',
})
export class AvailabilityComponent {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  // ---------- generator form ----------
  protected readonly minDate = isoDate(new Date());
  protected readonly date = signal(isoDate(addDays(new Date(), 1)));
  protected readonly start = signal('09:00');
  protected readonly end = signal('12:00');
  protected readonly duration = signal(30);
  protected readonly durations = [15, 20, 30, 45, 60];
  protected readonly creating = signal(false);
  protected readonly formError = signal<string | null>(null);

  protected readonly preview = computed(() => {
    const [sh, sm] = this.start().split(':').map(Number);
    const [eh, em] = this.end().split(':').map(Number);
    const minutes = eh * 60 + em - (sh * 60 + sm);
    return minutes > 0 ? Math.floor(minutes / this.duration()) : 0;
  });

  // ---------- week view ----------
  protected readonly weekStart = signal(startOfWeek(new Date()));
  protected readonly slots = signal<Slot[]>([]);
  protected readonly loading = signal(true);
  protected readonly deleting = signal<number | null>(null);

  protected readonly days = computed(() => {
    const today = startOfDay(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(this.weekStart(), i);
      const daySlots = this.slots().filter((s) => sameDay(new Date(s.startTime), date));
      return {
        date,
        isToday: sameDay(date, today),
        isPast: date < today,
        slots: daySlots,
        booked: daySlots.filter((s) => s.status === 'BOOKED').length,
      };
    });
  });

  protected readonly weekTotals = computed(() => {
    const all = this.slots();
    const booked = all.filter((s) => s.status === 'BOOKED').length;
    return { total: all.length, booked, free: all.length - booked };
  });

  protected readonly canGoBack = computed(() => this.weekStart() > startOfWeek(new Date()));

  constructor() {
    this.loadWeek();
  }

  preset(start: string, end: string) {
    this.start.set(start);
    this.end.set(end);
  }

  create() {
    this.formError.set(null);
    if (this.preview() === 0) {
      this.formError.set("L'heure de fin doit être après l'heure de début et couvrir au moins un créneau.");
      return;
    }
    this.creating.set(true);
    this.api
      .createSlots({ date: this.date(), startTime: this.start(), endTime: this.end(), durationMinutes: this.duration() })
      .subscribe({
        next: (created) => {
          this.creating.set(false);
          this.toast.success(
            `${created.length} créneau${created.length > 1 ? 'x' : ''} ajouté${created.length > 1 ? 's' : ''}`,
            'Ils sont immédiatement visibles par les patients.',
          );
          // show the week that contains the new slots
          this.weekStart.set(startOfWeek(new Date(this.date() + 'T00:00:00')));
          this.loadWeek();
        },
        error: (err) => {
          this.creating.set(false);
          this.formError.set(errorMessage(err));
        },
      });
  }

  shiftWeek(direction: 1 | -1) {
    this.weekStart.set(addDays(this.weekStart(), 7 * direction));
    this.loadWeek();
  }

  loadWeek() {
    this.loading.set(true);
    this.api.mySlots(isoDate(this.weekStart()), isoDate(addDays(this.weekStart(), 6))).subscribe({
      next: (s) => {
        this.slots.set(s);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error('Chargement impossible', errorMessage(err));
      },
    });
  }

  remove(slot: Slot) {
    this.deleting.set(slot.id);
    this.api.deleteSlot(slot.id).subscribe({
      next: () => {
        this.deleting.set(null);
        this.slots.update((list) => list.filter((s) => s.id !== slot.id));
      },
      error: (err) => {
        this.deleting.set(null);
        this.toast.error('Suppression impossible', errorMessage(err));
      },
    });
  }

  isPast(slot: Slot) {
    return new Date(slot.startTime) < new Date();
  }
}
