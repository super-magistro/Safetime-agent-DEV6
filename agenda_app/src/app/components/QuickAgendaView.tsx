import { Appointment } from '../types/appointment';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Clock, MapPin, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

interface QuickAgendaViewProps {
  appointments: Appointment[];
  title: string;
}

export function QuickAgendaView({ appointments, title }: QuickAgendaViewProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'tentative':
        return <AlertCircle className="w-4 h-4 text-orange-600" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmé';
      case 'tentative':
        return 'À confirmer';
      case 'cancelled':
        return 'Annulé';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'tentative':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Filter out cancelled appointments for the main view
  const activeAppointments = appointments.filter(apt => apt.status !== 'cancelled');

  if (activeAppointments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-4">
            Aucun rendez-vous
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {activeAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className={`p-3 rounded-lg border-l-4 bg-white hover:shadow-md transition-shadow ${
                appointment.status === 'confirmed'
                  ? 'border-l-green-500'
                  : appointment.status === 'tentative'
                  ? 'border-l-orange-500'
                  : 'border-l-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="font-semibold text-base">{appointment.title}</h4>
                <div className="flex items-center gap-1">
                  {getStatusIcon(appointment.status)}
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span className="font-medium">{appointment.startTime}</span>
                  <span>-</span>
                  <span>{appointment.endTime}</span>
                </div>
                {appointment.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>{appointment.location}</span>
                  </div>
                )}
              </div>

              {appointment.status === 'tentative' && (
                <Badge variant="outline" className="mt-2 bg-orange-50 text-orange-700 border-orange-200">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  À confirmer
                </Badge>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}