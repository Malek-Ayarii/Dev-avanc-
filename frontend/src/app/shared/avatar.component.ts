import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { avatarColor, initials } from '../core/utils';

@Component({
  selector: 'app-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:inline-flex' },
  template: `<span class="avatar" [class]="size()" [style.background]="color()" [attr.aria-label]="name()">{{ text() }}</span>`,
})
export class AvatarComponent {
  readonly name = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  protected readonly text = computed(() => initials(this.name()));
  protected readonly color = computed(() => avatarColor(this.name()));
}
