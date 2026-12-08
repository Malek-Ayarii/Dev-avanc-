import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import {
  AppNotification,
  Appointment,
  AppointmentStats,
  Doctor,
  DoctorUpdate,
  Slot,
  SlotBatch,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // ---------- doctor-service ----------
  searchDoctors(q?: string, specialty?: string) {
    let params = new HttpParams();
    if (q) params = params.set('q', q);
    if (specialty) params = params.set('specialty', specialty);
    return this.http.get<Doctor[]>(`${API_URL}/doctors`, { params });
  }

  specialties() {
    return this.http.get<string[]>(`${API_URL}/doctors/specialties`);
  }

  doctor(id: number) {
    return this.http.get<Doctor>(`${API_URL}/doctors/${id}`);
  }

  doctorSlots(id: number, from: string, to: string) {
    return this.http.get<Slot[]>(`${API_URL}/doctors/${id}/slots`, { params: { from, to } });
  }

  myDoctorProfile() {
    return this.http.get<Doctor>(`${API_URL}/doctors/me`);
  }

  updateMyDoctorProfile(body: DoctorUpdate) {
    return this.http.put<Doctor>(`${API_URL}/doctors/me`, body);
  }

  mySlots(from: string, to: string) {
    return this.http.get<Slot[]>(`${API_URL}/doctors/me/slots`, { params: { from, to } });
  }

  createSlots(body: SlotBatch) {
    return this.http.post<Slot[]>(`${API_URL}/doctors/me/slots`, body);
  }

  deleteSlot(slotId: number) {
    return this.http.delete<void>(`${API_URL}/doctors/me/slots/${slotId}`);
  }

  // ---------- appointment-service (WebFlux) ----------
  book(slotId: number, reason: string) {
    return this.http.post<Appointment>(`${API_URL}/appointments`, { slotId, reason });
  }

  myAppointments() {
    return this.http.get<Appointment[]>(`${API_URL}/appointments/me`);
  }

  myStats() {
    return this.http.get<AppointmentStats>(`${API_URL}/appointments/me/stats`);
  }

  cancelAppointment(id: number) {
    return this.http.patch<Appointment>(`${API_URL}/appointments/${id}/cancel`, {});
  }

  completeAppointment(id: number) {
    return this.http.patch<Appointment>(`${API_URL}/appointments/${id}/complete`, {});
  }

  // ---------- notification-service ----------
  notifications() {
    return this.http.get<AppNotification[]>(`${API_URL}/notifications/me`);
  }

  unreadCount() {
    return this.http.get<{ count: number }>(`${API_URL}/notifications/me/unread-count`);
  }

  markRead(id: number) {
    return this.http.patch<AppNotification>(`${API_URL}/notifications/${id}/read`, {});
  }

  markAllRead() {
    return this.http.patch<{ updated: number }>(`${API_URL}/notifications/me/read-all`, {});
  }
}
