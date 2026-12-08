import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from './config';
import { AuthResponse, RegisterRequest, User } from './models';

const TOKEN_KEY = 'medibook.token';
const USER_KEY = 'medibook.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly _token = signal<string | null>(null);
  private readonly _user = signal<User | null>(null);

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isDoctor = computed(() => this._user()?.role === 'DOCTOR');
  readonly isPatient = computed(() => this._user()?.role === 'PATIENT');
  readonly fullName = computed(() => {
    const u = this._user();
    return u ? `${u.firstName} ${u.lastName}` : '';
  });

  constructor() {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = localStorage.getItem(USER_KEY);
    if (token && user && !this.isExpired(token)) {
      this._token.set(token);
      this._user.set(JSON.parse(user));
    } else {
      this.clear();
    }
  }

  token(): string | null {
    const t = this._token();
    if (t && this.isExpired(t)) {
      this.clear();
      return null;
    }
    return t;
  }

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((res) => this.store(res)));
  }

  register(body: RegisterRequest) {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register`, body).pipe(tap((res) => this.store(res)));
  }

  logout(redirect = true) {
    this.clear();
    if (redirect) this.router.navigate(['/login']);
  }

  /** Landing page after login, depending on the role. */
  homeUrl(): string {
    return this.isDoctor() ? '/doctor/dashboard' : '/appointments';
  }

  private store(res: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this._token.set(res.token);
    this._user.set(res.user);
  }

  private clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._token.set(null);
    this._user.set(null);
  }

  private isExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }
}
