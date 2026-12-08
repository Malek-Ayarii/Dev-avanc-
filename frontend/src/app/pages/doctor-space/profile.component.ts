import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Doctor } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { SPECIALTIES, errorMessage } from '../../core/utils';
import { AvatarComponent } from '../../shared/avatar.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-doctor-profile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, IconComponent, AvatarComponent],
  template: `
    <div class="container page">
      <div class="page-header">
        <div>
          <h1>Mon profil public</h1>
          <p>Ces informations sont visibles par les patients sur votre page de réservation.</p>
        </div>
        @if (doctor(); as d) {
          <a [routerLink]="['/doctors', d.id]" class="btn btn-secondary">Voir ma page publique <app-icon name="arrow-right" [size]="16" /></a>
        }
      </div>

      @if (loading()) {
        <div class="skeleton" style="height: 480px"></div>
      } @else if (!doctor()) {
        <div class="card empty-state">
          <span class="empty-icon"><app-icon name="alert" [size]="24" /></span>
          <h3>Profil introuvable</h3>
          <p>Votre profil médecin n'est pas encore disponible. Réessayez dans un instant.</p>
          <button class="btn btn-secondary" (click)="load()">Réessayer</button>
        </div>
      } @else {
        <div class="layout">
          <form class="card" [formGroup]="form" (ngSubmit)="save()">
            <div class="card-header"><h2>Informations professionnelles</h2></div>
            <div class="card-body form-grid">
              <div class="field">
                <label for="specialty">Spécialité</label>
                <select id="specialty" class="select" formControlName="specialty">
                  @for (s of specialties(); track s) { <option [value]="s">{{ s }}</option> }
                </select>
              </div>
              <div class="field">
                <label for="fee">Tarif de consultation (DT)</label>
                <input id="fee" type="number" min="0" class="input" formControlName="consultationFee" />
              </div>
              <div class="field">
                <label for="city">Ville</label>
                <input id="city" class="input" formControlName="city" />
              </div>
              <div class="field">
                <label for="years">Années d'expérience</label>
                <input id="years" type="number" min="0" class="input" formControlName="yearsOfExperience" />
              </div>
              <div class="field full">
                <label for="address">Adresse du cabinet</label>
                <input id="address" class="input" formControlName="address" />
              </div>
              <div class="field">
                <label for="phone">Téléphone du cabinet</label>
                <input id="phone" class="input" formControlName="phone" />
              </div>
              <div class="field">
                <label for="languages">Langues parlées</label>
                <input id="languages" class="input" formControlName="languages" placeholder="Français, Arabe…" />
              </div>
              <div class="field full">
                <label for="bio">Présentation</label>
                <textarea id="bio" class="textarea" rows="5" formControlName="bio" maxlength="1000"
                          placeholder="Votre parcours, vos domaines d'expertise…"></textarea>
                <span class="hint">{{ form.controls.bio.value.length }} / 1000</span>
              </div>
            </div>
            <div class="modal-footer" style="border-radius: 0 0 var(--radius) var(--radius)">
              <button type="button" class="btn btn-secondary" (click)="reset()" [disabled]="form.pristine || saving()">Annuler les modifications</button>
              <button type="submit" class="btn btn-primary" [disabled]="form.pristine || form.invalid || saving()">
                @if (saving()) { <span class="spinner"></span> }
                Enregistrer
              </button>
            </div>
          </form>

          @if (doctor(); as d) {
            <aside class="card card-pad preview">
              <span class="muted small label">Aperçu</span>
              <app-avatar [name]="d.fullName" size="xl" />
              <h3>Dr. {{ d.fullName }}</h3>
              <span class="badge badge-primary no-dot">{{ form.controls.specialty.value }}</span>
              <div class="facts">
                <span><app-icon name="map-pin" [size]="14" /> {{ form.controls.city.value || '—' }}</span>
                <span><app-icon name="banknote" [size]="14" /> {{ form.controls.consultationFee.value ?? '—' }} DT</span>
                <span><app-icon name="mail" [size]="14" /> {{ d.email }}</span>
              </div>
            </aside>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: 1fr 300px; gap: 24px; align-items: start; }
    .preview { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; position: sticky; top: calc(var(--nav-h) + 24px); }
    .label { align-self: flex-start; text-transform: uppercase; letter-spacing: .04em; font-weight: 600; }
    .facts { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; font-size: 13px; color: var(--muted);
      span { display: inline-flex; align-items: center; gap: 6px; justify-content: center; } }
    @media (max-width: 960px) { .layout { grid-template-columns: 1fr; } .preview { position: static; } }
  `,
})
export class DoctorProfileComponent {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);

  protected readonly doctor = signal<Doctor | null>(null);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly specialties = signal<string[]>(SPECIALTIES);

  protected form = this.fb.nonNullable.group({
    specialty: ['', Validators.required],
    city: [''],
    address: [''],
    phone: [''],
    bio: [''],
    consultationFee: [null as number | null, Validators.min(0)],
    yearsOfExperience: [null as number | null, Validators.min(0)],
    languages: [''],
  });

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.myDoctorProfile().subscribe({
      next: (d) => {
        this.doctor.set(d);
        if (!SPECIALTIES.includes(d.specialty)) this.specialties.set([d.specialty, ...SPECIALTIES]);
        this.reset();
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  reset() {
    const d = this.doctor();
    if (!d) return;
    this.form.reset({
      specialty: d.specialty,
      city: d.city ?? '',
      address: d.address ?? '',
      phone: d.phone ?? '',
      bio: d.bio ?? '',
      consultationFee: d.consultationFee ?? null,
      yearsOfExperience: d.yearsOfExperience ?? null,
      languages: d.languages ?? '',
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    this.api
      .updateMyDoctorProfile({
        ...v,
        consultationFee: v.consultationFee ?? undefined,
        yearsOfExperience: v.yearsOfExperience ?? undefined,
      })
      .subscribe({
        next: (d) => {
          this.doctor.set(d);
          this.reset();
          this.saving.set(false);
          this.toast.success('Profil mis à jour', 'Vos patients voient désormais ces informations.');
        },
        error: (err) => {
          this.saving.set(false);
          this.toast.error('Enregistrement impossible', errorMessage(err));
        },
      });
  }
}
