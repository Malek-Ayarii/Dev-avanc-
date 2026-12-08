import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Doctor } from '../../core/models';
import { AvatarComponent } from '../../shared/avatar.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, IconComponent, AvatarComponent, DatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  protected auth = inject(AuthService);

  protected query = '';
  protected specialty = '';
  protected readonly specialties = signal<string[]>([]);
  protected readonly doctors = signal<Doctor[]>([]);
  protected readonly loading = signal(true);

  protected readonly specialtyIcons: Record<string, string> = {
    Cardiologie: 'heart',
    'Médecine générale': 'stethoscope',
    Pédiatrie: 'users',
    Dermatologie: 'shield',
    Ophtalmologie: 'globe',
    Dentisterie: 'activity',
  };

  constructor() {
    this.api.specialties().subscribe({ next: (s) => this.specialties.set(s), error: () => {} });
    this.api.searchDoctors().subscribe({
      next: (d) => {
        this.doctors.set([...d].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 3));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  search() {
    this.router.navigate(['/doctors'], {
      queryParams: { q: this.query || null, specialty: this.specialty || null },
    });
  }
}
