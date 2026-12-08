import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <div class="toasts" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="t.kind" role="status">
          <app-icon [name]="icons[t.kind]" [size]="20" />
          <div class="content">
            <div class="title">{{ t.title }}</div>
            @if (t.message) { <div class="msg">{{ t.message }}</div> }
          </div>
          <button class="close" (click)="toast.dismiss(t.id)" aria-label="Fermer"><app-icon name="x" [size]="16" /></button>
        </div>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed; right: 20px; bottom: 20px; z-index: 200;
      display: flex; flex-direction: column; gap: 10px; width: min(380px, calc(100vw - 40px));
    }
    .toast {
      display: flex; gap: 12px; align-items: flex-start;
      padding: 14px 14px 14px 16px; border-radius: 12px;
      background: var(--surface); border: 1px solid var(--border);
      border-left: 4px solid var(--info); box-shadow: var(--shadow-lg);
      animation: pop-in .2s ease;
      > app-icon { color: var(--info); margin-top: 1px; }
      &.success { border-left-color: var(--success); > app-icon { color: var(--success); } }
      &.error { border-left-color: var(--danger); > app-icon { color: var(--danger); } }
      &.warning { border-left-color: #f59e0b; > app-icon { color: var(--warning); } }
    }
    .content { flex: 1; min-width: 0; }
    .title { font-weight: 600; color: var(--ink); font-size: 14px; }
    .msg { font-size: 13px; color: var(--muted); margin-top: 2px; }
    .close { border: none; background: none; color: var(--subtle); cursor: pointer; padding: 2px; border-radius: 6px; }
    .close:hover { color: var(--ink); background: #f1f5f9; }
  `,
})
export class ToastContainerComponent {
  protected toast = inject(ToastService);
  protected icons = { success: 'check-circle', error: 'x-circle', info: 'info', warning: 'alert' } as const;
}
