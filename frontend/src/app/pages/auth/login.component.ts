import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { errorMessage } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  styleUrl: './auth-layout.scss',
  styles: `
    .demo { margin-top: 28px; padding: 16px; border-radius: 12px; background: var(--surface); border: 1px dashed var(--border-strong); }
    .demo-title { font-size: 12px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; margin-bottom: 10px; }
    .demo-btn { flex: 1; justify-content: flex-start; height: auto; padding: 10px 12px; text-align: left; }
    .demo-btn small { display: block; font-weight: 400; color: var(--muted); font-size: 12px; }
  `,
  template: `
    <div class="auth">
      <aside class="auth-side">
        <h2>Votre santé, organisée simplement.</h2>
        <p>Accédez à vos rendez-vous, gérez votre agenda médical et recevez vos confirmations en temps réel.</p>
        <div class="features">
          <div class="feature">
            <span class="f-icon"><app-icon name="calendar-check" /></span>
            <div><b>Réservation en ligne 24h/24</b><span>Choisissez un créneau parmi les disponibilités réelles.</span></div>
          </div>
          <div class="feature">
            <span class="f-icon"><app-icon name="bell" /></span>
            <div><b>Notifications automatiques</b><span>Patient et médecin sont prévenus à chaque réservation.</span></div>
          </div>
          <div class="feature">
            <span class="f-icon"><app-icon name="lock" /></span>
            <div><b>Accès sécurisé par JWT</b><span>Vos données sont protégées à chaque requête.</span></div>
          </div>
        </div>
      </aside>

      <section class="auth-main">
        <div class="auth-card">
          <h1>Bon retour parmi nous</h1>
          <p class="sub">Connectez-vous pour gérer vos rendez-vous.</p>

          @if (error()) {
            <div class="alert alert-danger" style="margin-bottom: 18px" role="alert">
              <app-icon name="alert" [size]="18" /> <span>{{ error() }}</span>
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" class="stack" novalidate>
            <div class="field">
              <label for="email">Adresse e-mail</label>
              <input id="email" type="email" class="input" formControlName="email" autocomplete="email"
                     placeholder="vous@exemple.com" [class.invalid]="invalid('email')" />
              @if (invalid('email')) { <span class="error">Saisissez une adresse e-mail valide.</span> }
            </div>
            <div class="field">
              <label for="password">Mot de passe</label>
              <div class="pwd-wrap">
                <input id="password" [type]="showPwd() ? 'text' : 'password'" class="input" formControlName="password"
                       autocomplete="current-password" [class.invalid]="invalid('password')" />
                <button type="button" class="pwd-toggle" (click)="showPwd.set(!showPwd())">{{ showPwd() ? 'Masquer' : 'Afficher' }}</button>
              </div>
              @if (invalid('password')) { <span class="error">Le mot de passe est requis.</span> }
            </div>
            <button class="btn btn-primary btn-lg btn-block" type="submit" [disabled]="loading()">
              @if (loading()) { <span class="spinner"></span> }
              Se connecter
            </button>
          </form>

          <div class="demo">
            <div class="demo-title">Comptes de démonstration</div>
            <div class="row">
              <button class="btn btn-secondary demo-btn" type="button" (click)="fill('patient@medibook.com')">
                <app-icon name="user" />
                <span>Patient<small>Sarah Ben Ali</small></span>
              </button>
              <button class="btn btn-secondary demo-btn" type="button" (click)="fill('amira.mansour@medibook.com')">
                <app-icon name="stethoscope" />
                <span>Médecin<small>Dr. Amira Mansour</small></span>
              </button>
            </div>
          </div>

          <p class="switch">Pas encore de compte ? <a routerLink="/register">Créer un compte</a></p>
        </div>
      </section>
    </div>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  /** bound from the ?returnUrl= query param */
  readonly returnUrl = input<string>();

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showPwd = signal(false);
  private submitted = false;

  protected form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  invalid(name: 'email' | 'password') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted);
  }

  fill(email: string) {
    this.form.setValue({ email, password: 'password123' });
    this.error.set(null);
  }

  submit() {
    this.submitted = true;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (res) => {
        this.toast.success(`Bonjour ${res.user.firstName} !`, 'Vous êtes connecté.');
        this.router.navigateByUrl(this.returnUrl() || this.auth.homeUrl());
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(errorMessage(err, 'Connexion impossible.'));
      },
    });
  }
}
