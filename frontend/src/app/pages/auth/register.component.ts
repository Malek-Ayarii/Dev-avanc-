import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Role } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { SPECIALTIES, errorMessage } from '../../core/utils';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  styleUrl: './auth-layout.scss',
  styles: `
    .roles { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 8px; }
    .role {
      display: flex; gap: 12px; align-items: center; padding: 14px; text-align: left;
      border: 1.5px solid var(--border-strong); border-radius: 12px; background: var(--surface); cursor: pointer;
      color: var(--text); font: inherit;
      &:hover { border-color: var(--primary); }
      &.active { border-color: var(--primary); background: var(--primary-50); box-shadow: 0 0 0 3px var(--primary-100); }
      b { display: block; color: var(--ink); font-size: 14px; }
      small { color: var(--muted); font-size: 12px; }
    }
    .role-icon {
      display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; flex-shrink: 0;
      border-radius: 9px; background: #f1f5f9; color: var(--muted);
    }
    .role.active .role-icon { background: var(--primary); color: #fff; }
    .auth-card { max-width: 520px; }
  `,
  template: `
    <div class="auth">
      <aside class="auth-side">
        <h2>{{ role() === 'DOCTOR' ? 'Développez votre patientèle.' : 'Votre prochain rendez-vous en 2 minutes.' }}</h2>
        <p>
          {{ role() === 'DOCTOR'
            ? 'Publiez vos disponibilités et laissez vos patients réserver en ligne. Vous êtes notifié à chaque nouveau rendez-vous.'
            : 'Créez votre compte gratuitement et réservez auprès des médecins disponibles près de chez vous.' }}
        </p>
        <div class="features">
          <div class="feature">
            <span class="f-icon"><app-icon name="zap" /></span>
            <div><b>Inscription rapide</b><span>Quelques informations suffisent pour commencer.</span></div>
          </div>
          <div class="feature">
            <span class="f-icon"><app-icon name="calendar" /></span>
            <div><b>Agenda en temps réel</b><span>Les créneaux réservés disparaissent instantanément.</span></div>
          </div>
          <div class="feature">
            <span class="f-icon"><app-icon name="shield" /></span>
            <div><b>Mots de passe chiffrés</b><span>Stockés avec BCrypt, jamais en clair.</span></div>
          </div>
        </div>
      </aside>

      <section class="auth-main">
        <div class="auth-card">
          <h1>Créer un compte</h1>
          <p class="sub">Choisissez votre profil pour commencer.</p>

          <div class="roles" role="radiogroup" aria-label="Type de compte">
            <button type="button" class="role" [class.active]="role() === 'PATIENT'" role="radio"
                    [attr.aria-checked]="role() === 'PATIENT'" (click)="setRole('PATIENT')">
              <span class="role-icon"><app-icon name="user" /></span>
              <span><b>Patient</b><small>Je cherche un médecin</small></span>
            </button>
            <button type="button" class="role" [class.active]="role() === 'DOCTOR'" role="radio"
                    [attr.aria-checked]="role() === 'DOCTOR'" (click)="setRole('DOCTOR')">
              <span class="role-icon"><app-icon name="stethoscope" /></span>
              <span><b>Médecin</b><small>Je propose des consultations</small></span>
            </button>
          </div>

          @if (error()) {
            <div class="alert alert-danger" style="margin: 16px 0" role="alert">
              <app-icon name="alert" [size]="18" /> <span>{{ error() }}</span>
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid" style="margin-top: 16px" novalidate>
            <div class="field">
              <label for="firstName">Prénom</label>
              <input id="firstName" class="input" formControlName="firstName" autocomplete="given-name" [class.invalid]="invalid('firstName')" />
              @if (invalid('firstName')) { <span class="error">Le prénom est requis.</span> }
            </div>
            <div class="field">
              <label for="lastName">Nom</label>
              <input id="lastName" class="input" formControlName="lastName" autocomplete="family-name" [class.invalid]="invalid('lastName')" />
              @if (invalid('lastName')) { <span class="error">Le nom est requis.</span> }
            </div>
            <div class="field full">
              <label for="email">Adresse e-mail</label>
              <input id="email" type="email" class="input" formControlName="email" autocomplete="email"
                     placeholder="vous@exemple.com" [class.invalid]="invalid('email')" />
              @if (invalid('email')) { <span class="error">Saisissez une adresse e-mail valide.</span> }
            </div>
            <div class="field">
              <label for="phone">Téléphone <span class="muted">(facultatif)</span></label>
              <input id="phone" type="tel" class="input" formControlName="phone" autocomplete="tel" placeholder="+216 …" />
            </div>
            <div class="field">
              <label for="password">Mot de passe</label>
              <div class="pwd-wrap">
                <input id="password" [type]="showPwd() ? 'text' : 'password'" class="input" formControlName="password"
                       autocomplete="new-password" [class.invalid]="invalid('password')" />
                <button type="button" class="pwd-toggle" (click)="showPwd.set(!showPwd())">{{ showPwd() ? 'Masquer' : 'Afficher' }}</button>
              </div>
              @if (invalid('password')) { <span class="error">6 caractères minimum.</span> } @else { <span class="hint">6 caractères minimum</span> }
            </div>

            @if (role() === 'DOCTOR') {
              <div class="field">
                <label for="specialty">Spécialité</label>
                <select id="specialty" class="select" formControlName="specialty" [class.invalid]="invalid('specialty')">
                  <option value="" disabled>Choisir…</option>
                  @for (s of specialties; track s) { <option [value]="s">{{ s }}</option> }
                </select>
                @if (invalid('specialty')) { <span class="error">Choisissez une spécialité.</span> }
              </div>
              <div class="field">
                <label for="city">Ville du cabinet</label>
                <input id="city" class="input" formControlName="city" placeholder="Tunis" />
              </div>
            }

            <div class="full">
              <button class="btn btn-primary btn-lg btn-block" type="submit" [disabled]="loading()">
                @if (loading()) { <span class="spinner"></span> }
                {{ role() === 'DOCTOR' ? 'Créer mon compte médecin' : 'Créer mon compte' }}
              </button>
            </div>
          </form>

          <p class="switch">Déjà inscrit ? <a routerLink="/login">Se connecter</a></p>
        </div>
      </section>
    </div>
  `,
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  /** ?role=DOCTOR preselects the doctor profile */
  readonly roleParam = input<string>(undefined, { alias: 'role' });

  protected readonly specialties = SPECIALTIES;
  protected readonly role = signal<Role>('PATIENT');
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showPwd = signal(false);
  private submitted = false;

  protected form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: ['', [Validators.required, Validators.minLength(6)]],
    specialty: [''],
    city: [''],
  });

  ngOnInit() {
    if (this.roleParam() === 'DOCTOR') this.setRole('DOCTOR');
  }

  setRole(role: Role) {
    this.role.set(role);
    const specialty = this.form.controls.specialty;
    specialty.setValidators(role === 'DOCTOR' ? Validators.required : null);
    specialty.updateValueAndValidity();
  }

  invalid(name: keyof typeof this.form.controls) {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted);
  }

  submit() {
    this.submitted = true;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    const v = this.form.getRawValue();
    const isDoctor = this.role() === 'DOCTOR';
    this.auth
      .register({
        firstName: v.firstName,
        lastName: v.lastName,
        email: v.email,
        password: v.password,
        phone: v.phone || undefined,
        role: this.role(),
        specialty: isDoctor ? v.specialty : undefined,
        city: isDoctor ? v.city || undefined : undefined,
      })
      .subscribe({
        next: (res) => {
          this.toast.success('Compte créé', `Bienvenue sur MediBook, ${res.user.firstName} !`);
          this.router.navigateByUrl(isDoctor ? '/doctor/availability' : '/doctors');
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(errorMessage(err, 'Inscription impossible.'));
        },
      });
  }
}
