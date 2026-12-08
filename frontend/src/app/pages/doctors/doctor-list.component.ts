import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Doctor } from '../../core/models';
import { errorMessage } from '../../core/utils';
import { AvatarComponent } from '../../shared/avatar.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-doctor-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, DatePipe, IconComponent, AvatarComponent],
  templateUrl: './doctor-list.component.html',
  styleUrl: './doctor-list.component.scss',
})
export class DoctorListComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);

  readonly q = input<string>();
  readonly specialty = input<string>();

  protected search = '';
  protected readonly activeSpecialty = signal('');
  protected readonly specialties = signal<string[]>([]);
  protected readonly doctors = signal<Doctor[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  private debounce?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    this.search = this.q() ?? '';
    this.activeSpecialty.set(this.specialty() ?? '');
    this.api.specialties().subscribe({ next: (s) => this.specialties.set(s), error: () => {} });
    this.load();
  }

  selectSpecialty(s: string) {
    this.activeSpecialty.set(this.activeSpecialty() === s ? '' : s);
    this.load();
  }

  onSearchInput() {
    clearTimeout(this.debounce);
    this.debounce = setTimeout(() => this.load(), 300);
  }

  reset() {
    this.search = '';
    this.activeSpecialty.set('');
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.router.navigate([], {
      queryParams: { q: this.search || null, specialty: this.activeSpecialty() || null },
      replaceUrl: true,
    });
    this.api.searchDoctors(this.search.trim(), this.activeSpecialty()).subscribe({
      next: (d) => {
        this.doctors.set(d);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }
}
