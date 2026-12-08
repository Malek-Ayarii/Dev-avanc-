import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards';

export const routes: Routes = [
  {
    path: '',
    title: 'MediBook · Rendez-vous médicaux en ligne',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    title: 'Connexion · MediBook',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'Créer un compte · MediBook',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'doctors',
    title: 'Trouver un médecin · MediBook',
    loadComponent: () => import('./pages/doctors/doctor-list.component').then((m) => m.DoctorListComponent),
  },
  {
    path: 'doctors/:id',
    title: 'Prendre rendez-vous · MediBook',
    loadComponent: () => import('./pages/doctors/doctor-detail.component').then((m) => m.DoctorDetailComponent),
  },
  {
    path: 'appointments',
    title: 'Mes rendez-vous · MediBook',
    canActivate: [roleGuard('PATIENT')],
    loadComponent: () =>
      import('./pages/patient/my-appointments.component').then((m) => m.MyAppointmentsComponent),
  },
  {
    path: 'notifications',
    title: 'Notifications · MediBook',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/notifications/notifications.component').then((m) => m.NotificationsComponent),
  },
  {
    path: 'doctor',
    canActivate: [roleGuard('DOCTOR')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Tableau de bord · MediBook',
        loadComponent: () =>
          import('./pages/doctor-space/dashboard.component').then((m) => m.DoctorDashboardComponent),
      },
      {
        path: 'availability',
        title: 'Mes disponibilités · MediBook',
        loadComponent: () =>
          import('./pages/doctor-space/availability.component').then((m) => m.AvailabilityComponent),
      },
      {
        path: 'profile',
        title: 'Mon profil · MediBook',
        loadComponent: () =>
          import('./pages/doctor-space/profile.component').then((m) => m.DoctorProfileComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
