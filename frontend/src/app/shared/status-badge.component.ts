import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppointmentStatus } from '../core/models';

@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="cls()">{{ label() }}</span>`,
})
export class StatusBadgeComponent {
  readonly status = input.required<AppointmentStatus>();
  protected readonly label = computed(
    () => ({ CONFIRMED: 'Confirmé', CANCELLED: 'Annulé', COMPLETED: 'Terminé' })[this.status()],
  );
  protected readonly cls = computed(
    () => ({ CONFIRMED: 'badge-success', CANCELLED: 'badge-danger', COMPLETED: 'badge-info' })[this.status()],
  );
}
