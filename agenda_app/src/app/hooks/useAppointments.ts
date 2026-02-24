import { useState, useEffect } from 'react';
import { Appointment, UserRole, AppointmentChange, AppointmentStatus } from '../types/appointment';

const STORAGE_KEY = 'appointments_data';
const HISTORY_KEY = 'appointments_history';

export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [history, setHistory] = useState<AppointmentChange[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const storedHistory = localStorage.getItem(HISTORY_KEY);
    if (stored) {
      try {
        setAppointments(JSON.parse(stored));
      } catch (error) {
        console.error('Error loading appointments:', error);
      }
    }
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (error) {
        console.error('Error loading history:', error);
      }
    }
  }, []);

  // Save to localStorage whenever appointments change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  }, [appointments]);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const addToHistory = (change: Omit<AppointmentChange, 'id' | 'timestamp'>) => {
    const newChange: AppointmentChange = {
      ...change,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    setHistory(prev => [newChange, ...prev].slice(0, 100)); // Keep last 100 changes
  };

  const addAppointment = (appointment: Omit<Appointment, 'id' | 'createdAt'>) => {
    const newAppointment: Appointment = {
      ...appointment,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: appointment.status || 'confirmed',
    };
    setAppointments(prev => [...prev, newAppointment]);
    
    addToHistory({
      appointmentId: newAppointment.id,
      modifiedBy: newAppointment.createdBy,
      action: 'created',
      changes: `Created: ${newAppointment.title}`,
    });
    
    return newAppointment;
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>, modifiedBy: UserRole) => {
    const oldAppointment = appointments.find(apt => apt.id === id);
    
    setAppointments(prev =>
      prev.map(apt => (apt.id === id ? { 
        ...apt, 
        ...updates,
        lastModifiedBy: modifiedBy,
        lastModifiedAt: new Date().toISOString(),
      } : apt))
    );
    
    if (oldAppointment) {
      const changes = Object.keys(updates)
        .map(key => `${key}: ${(oldAppointment as any)[key]} → ${(updates as any)[key]}`)
        .join(', ');
      
      addToHistory({
        appointmentId: id,
        modifiedBy,
        action: updates.status ? 'status_changed' : 'updated',
        changes,
        previousStatus: updates.status ? oldAppointment.status : undefined,
        newStatus: updates.status || undefined,
      });
    }
  };

  const deleteAppointment = (id: string, deletedBy: UserRole) => {
    const appointment = appointments.find(apt => apt.id === id);
    setAppointments(prev => prev.filter(apt => apt.id !== id));
    
    if (appointment) {
      addToHistory({
        appointmentId: id,
        modifiedBy: deletedBy,
        action: 'deleted',
        changes: `Deleted: ${appointment.title}`,
      });
    }
  };

  const checkConflict = (
    date: string,
    startTime: string,
    endTime: string,
    excludeId?: string
  ): Appointment | null => {
    const relevantAppointments = appointments.filter(
      apt => apt.date === date && apt.id !== excludeId && apt.status !== 'cancelled'
    );

    for (const apt of relevantAppointments) {
      // Convert times to minutes for easier comparison
      const aptStart = timeToMinutes(apt.startTime);
      const aptEnd = timeToMinutes(apt.endTime);
      const newStart = timeToMinutes(startTime);
      const newEnd = timeToMinutes(endTime);

      // Check for overlap
      if (
        (newStart >= aptStart && newStart < aptEnd) ||
        (newEnd > aptStart && newEnd <= aptEnd) ||
        (newStart <= aptStart && newEnd >= aptEnd)
      ) {
        return apt;
      }
    }

    return null;
  };

  const getAppointmentsByDate = (date: string) => {
    return appointments
      .filter(apt => apt.date === date)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const getAppointmentsByDateRange = (startDate: string, endDate: string) => {
    return appointments
      .filter(apt => apt.date >= startDate && apt.date <= endDate)
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare !== 0) return dateCompare;
        return a.startTime.localeCompare(b.startTime);
      });
  };

  return {
    appointments,
    history,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    checkConflict,
    getAppointmentsByDate,
    getAppointmentsByDateRange,
  };
}

// Helper function to convert HH:mm to minutes
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}