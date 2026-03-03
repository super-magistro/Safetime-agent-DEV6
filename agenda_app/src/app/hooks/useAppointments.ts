import { gql } from '@apollo/client/core';
import { useQuery, useMutation } from '@apollo/client/react';
import { Appointment, AppointmentChange, ConflictResponse } from '../types/appointment';

const GET_EVENTS = gql`
  query GetEvents($from: String!, $to: String!) {
    events(from: $from, to: $to) {
      id
      title
      start
      end
      status
      is_protected
    }
  }
`;

const CREATE_EVENT = gql`
  mutation CreateEvent($input: CreateEventInput!) {
    createEvent(input: $input) {
      id
    }
  }
`;

const DELETE_EVENT = gql`
  mutation DeleteEvent($id: ID!) {
    deleteEvent(id: $id)
  }
`;

const UPDATE_EVENT = gql`
  mutation UpdateEvent($id: ID!, $input: UpdateEventInput!) {
    updateEvent(id: $id, input: $input) {
      id
    }
  }
`;

export function useAppointments() {
  const { data, loading, refetch } = useQuery<
    { events: Appointment[] },
    { from: string; to: string }
  >(GET_EVENTS, {
    variables: { 
      from: "2026-01-01T00:00:00Z", 
      to: "2026-12-31T23:59:59Z" 
    }
  });

  const [createEvent] = useMutation(CREATE_EVENT);
  const [deleteEventMutation] = useMutation(DELETE_EVENT);
  const [updateEventMutation] = useMutation(UPDATE_EVENT);

  const appointments: Appointment[] = data?.events || [];

  const addAppointment = async (appointment: Omit<Appointment, "id" | "createdAt">) => {
    await createEvent({
      variables: { input: appointment },
    });
    await refetch();
  };

  const deleteAppointment = async (id: string) => {
    await deleteEventMutation({ variables: { id } });
    await refetch();
  };

  const updateAppointment = async (id: string, updates: Partial<Appointment>) => {
    await updateEventMutation({
      variables: { id, input: updates },
    });
    await refetch();
  };

  const checkConflict = async (start: string, end: string): Promise<ConflictResponse> => {
    // Placeholder en attendant l’API backend
    return {
      level: 'none',
      message: 'Créneau disponible',
      conflict_ids: [],
    };
  };

  return {
    appointments,
    history: [] as AppointmentChange[], // Typage explicite pour HistoryPanel
    loading,
    addAppointment,
    deleteAppointment,
    updateAppointment,
    checkConflict,
    refresh: async () => {
      await refetch();
    }
  };
}