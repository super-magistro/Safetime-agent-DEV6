export type UserRole = 'director' | 'secretary';

export type AppointmentStatus = 'confirmed' | 'tentative' | 'cancelled';

export interface Appointment {
  id: string;
  title: string;
  description?: string;
  start: string; // ISO 8601
  end: string;   // ISO 8601
  status: AppointmentStatus;
  createdBy?: UserRole;
  createdAt?: string;
  location?: string;
}

// L'interface qui manquait pour ton historique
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

// Optionnel : Pour la réponse de conflit GraphQL
export interface ConflictResponse {
  level: 'none' | 'low' | 'medium' | 'high';
  message: string;
  conflict_ids?: string[];
}