export type Role = 'PATIENT' | 'DOCTOR';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  expiresIn: number;
  user: User;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role: Role;
  specialty?: string;
  city?: string;
}

export interface Doctor {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  specialty: string;
  city?: string;
  address?: string;
  phone?: string;
  bio?: string;
  consultationFee?: number;
  yearsOfExperience?: number;
  languages?: string;
  rating?: number;
  availableSlots: number;
  nextAvailable?: string;
}

export interface DoctorUpdate {
  specialty: string;
  city?: string;
  address?: string;
  phone?: string;
  bio?: string;
  consultationFee?: number;
  yearsOfExperience?: number;
  languages?: string;
}

export type SlotStatus = 'AVAILABLE' | 'BOOKED';

export interface Slot {
  id: number;
  doctorId: number;
  startTime: string;
  endTime: string;
  status: SlotStatus;
}

export interface SlotBatch {
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

export type AppointmentStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface Appointment {
  id: number;
  slotId: number;
  doctorId: number;
  doctorEmail: string;
  doctorName: string;
  specialty: string;
  patientId: number;
  patientEmail: string;
  patientName: string;
  startTime: string;
  endTime: string;
  reason?: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface AppointmentStats {
  total: number;
  upcoming: number;
  today: number;
  completed: number;
  cancelled: number;
}

export type NotificationType = 'WELCOME' | 'APPOINTMENT_CREATED' | 'APPOINTMENT_CANCELLED';

export interface AppNotification {
  id: number;
  recipientEmail: string;
  type: NotificationType;
  title: string;
  message: string;
  appointmentId?: number;
  read: boolean;
  createdAt: string;
}
