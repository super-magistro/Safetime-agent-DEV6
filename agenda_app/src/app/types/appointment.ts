export type UserRole = 'director' | 'secretary';

export type AppointmentStatus = 'confirmed' | 'tentative' | 'cancelled';

export interface Appointment {
  id: string;
  title: string;
  description?: string;
  date: string; // ISO date string
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  createdBy: UserRole;
  createdAt: string;
  lastModifiedBy?: UserRole;
  lastModifiedAt?: string;
  status: AppointmentStatus;
  priority?: 'low' | 'medium' | 'high';
  location?: string;
  participants?: string;
}

export interface TimeSlot {
  start: string;
  end: string;
}

export interface AppointmentChange {
  id: string;
  appointmentId: string;
  timestamp: string;
  modifiedBy: UserRole;
  action: 'created' | 'updated' | 'deleted' | 'status_changed';
  changes?: string;
  previousStatus?: AppointmentStatus;
  newStatus?: AppointmentStatus;
}