import { Appointment } from '../types/appointment';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Clock, MapPin, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

interface QuickAgendaViewProps {
  appointments: Appointment[];
  title: string;
}

export function QuickAgendaView({ appointments, title }: QuickAgendaViewProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'tentative':
        return <AlertCircle className="w-4 h-4 text-amber-600" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  // Filtrage des rendez-vous annulés pour ne pas encombrer la vue rapide
  const activeAppointments = appointments.filter(apt => apt.status !== 'cancelled');

  if (activeAppointments.length === 0) {
    return (
      <Card className="border-dashed bg-slate-50/50">
        <CardHeader>
          <CardTitle className="text-slate-500 text-sm font-medium uppercase tracking-wider">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-slate-400 text-sm py-6 italic">
            Votre emploi du temps est libre.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border-slate-200 overflow-hidden">
      <CardHeader className="bg-white border-b py-3">
        <CardTitle className="text-slate-800 text-sm font-bold uppercase tracking-wider flex justify-between items-center">
          {title}
          <Badge variant="secondary" className="bg-slate-100 text-slate-600">
            {activeAppointments.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100">
          {activeAppointments.map((appointment) => {
            const startDate = parseISO(appointment.start);
            const endDate = parseISO(appointment.end);

            return (
              <div
                key={appointment.id}
                className={`p-4 bg-white hover:bg-slate-50 transition-colors border-l-4 ${
                  appointment.status === 'confirmed'
                    ? 'border-l-emerald-500'
                    : 'border-l-amber-500'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-1">
                  <h4 className="font-bold text-slate-900 leading-tight">{appointment.title}</h4>
                  <div className="shrink-0">{getStatusIcon(appointment.status)}</div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    <span>{format(startDate, 'HH:mm')}</span>
                    <span className="text-slate-300">-</span>
                    <span>{format(endDate, 'HH:mm')}</span>
                  </div>
                  
                  {appointment.location && (
                    <div className="flex items-center gap-1.5 text-sm text-slate-500">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[150px]">{appointment.location}</span>
                    </div>
                  )}
                </div>

                {appointment.status === 'tentative' && (
                  <div className="mt-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700 uppercase tracking-tighter">
                      Action requise : À confirmer
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}