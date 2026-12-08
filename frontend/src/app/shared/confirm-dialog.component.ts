import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  host: { '(document:keydown.escape)': 'cancelled.emit()' },
  template: `
    <div class="modal-backdrop" (click)="cancelled.emit()">
      <div class="modal" role="alertdialog" aria-modal="true" [attr.aria-label]="title()" (click)="$event.stopPropagation()">
        <div class="modal-body row" style="align-items:flex-start;gap:16px">
          <span class="confirm-icon" [class.danger]="danger()">
            <app-icon [name]="danger() ? 'alert' : 'info'" [size]="22" />
          </span>
          <div class="stack-sm">
            <h2>{{ title() }}</h2>
            <p class="muted">{{ message() }}</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="cancelled.emit()" [disabled]="busy()">{{ cancelLabel() }}</button>
          <button class="btn" [class.btn-danger]="danger()" [class.btn-primary]="!danger()" (click)="confirmed.emit()" [disabled]="busy()">
            @if (busy()) { <span class="spinner"></span> }
            {{ confirmLabel() }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .confirm-icon {
      display: flex; align-items: center; justify-content: center;
      width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
      background: var(--info-bg); color: var(--info);
      &.danger { background: var(--danger-bg); color: var(--danger); }
    }
  `,
})
export class ConfirmDialogComponent {
  readonly title = input.required<string>();
  readonly message = input('');
  readonly confirmLabel = input('Confirmer');
  readonly cancelLabel = input('Retour');
  readonly danger = input(false);
  readonly busy = input(false);
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
