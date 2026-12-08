import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { NotificationStore } from '../core/notification.store';
import { AppNotification } from '../core/models';
import { timeAgo } from '../core/utils';
import { AvatarComponent } from '../shared/avatar.component';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, IconComponent, AvatarComponent],
  host: { '(document:click)': 'onDocumentClick($event)', '(document:keydown.escape)': 'closeAll()' },
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  protected auth = inject(AuthService);
  protected notifications = inject(NotificationStore);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);

  protected readonly bellOpen = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly mobileOpen = signal(false);
  protected readonly timeAgo = timeAgo;

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => this.closeAll());
  }

  toggleBell() {
    const open = !this.bellOpen();
    this.closeAll();
    this.bellOpen.set(open);
    if (open) this.notifications.load();
  }

  toggleMenu() {
    const open = !this.menuOpen();
    this.closeAll();
    this.menuOpen.set(open);
  }

  openNotification(n: AppNotification) {
    this.notifications.markRead(n);
    this.bellOpen.set(false);
    this.router.navigate([this.auth.isDoctor() ? '/doctor/dashboard' : '/appointments']);
  }

  closeAll() {
    this.bellOpen.set(false);
    this.menuOpen.set(false);
    this.mobileOpen.set(false);
  }

  onDocumentClick(e: MouseEvent) {
    if (!this.host.nativeElement.contains(e.target as Node)) this.closeAll();
  }

  notifIcon(n: AppNotification): string {
    return n.type === 'APPOINTMENT_CANCELLED' ? 'calendar-x' : n.type === 'WELCOME' ? 'heart' : 'calendar-check';
  }
}
