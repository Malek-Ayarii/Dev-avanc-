import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { NotificationStore } from './core/notification.store';
import { NavbarComponent } from './layout/navbar.component';
import { ToastContainerComponent } from './shared/toast-container.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, NavbarComponent, ToastContainerComponent],
  template: `
    <app-navbar />
    <main>
      <router-outlet />
    </main>
    <footer class="footer">
      <div class="container footer-inner">
        <span>© 2026 MediBook · Mini-projet microservices ING-A2-GL</span>
        <span class="muted">Spring Boot · Spring Cloud · RabbitMQ · WebFlux · Angular</span>
      </div>
    </footer>
    <app-toast-container />
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-height: 100vh; }
    main { flex: 1; }
    .footer { border-top: 1px solid var(--border); background: var(--surface); font-size: 13px; color: var(--muted); }
    .footer-inner { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 20px 24px; }
  `,
})
export class App {
  private auth = inject(AuthService);
  private notifications = inject(NotificationStore);

  constructor() {
    // Start / stop polling notification-service with the session
    effect(() => {
      if (this.auth.isLoggedIn()) this.notifications.start();
      else this.notifications.stop();
    });
  }
}
