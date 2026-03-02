import { Appointment } from '../types/appointment';
import { Card } from './ui/card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { addDays, startOfWeek, format, isSameDay, parseISO, getHours } from 'date-fns';
import { fr } from 'date-fns/locale';

interface WeekCalendarProps {
  appointments: Appointment[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onAppointmentClick?: (appointment: Appointment) => void;
}

export function WeekCalendar({ appointments, currentDate, onDateChange, onAppointmentClick }: WeekCalendarProps) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const hours = Array.from({ length: 13 }, (_, i) => i + 8); // 8h à 20h

  // --- Fonctions de Navigation ---
  const goToPreviousWeek = () => onDateChange(addDays(currentDate, -7));
  const goToNextWeek = () => onDateChange(addDays(currentDate, 7));
  const goToToday = () => onDateChange(new Date());

  // --- Logique de filtrage (Utilise le champ 'start' ISO) ---
  const getAppointmentsForSlot = (day: Date, hour: number) => {
    return appointments.filter(apt => {
      const aptDate = parseISO(apt.start);
      return isSameDay(aptDate, day) && getHours(aptDate) === hour;
    });
  };

  const getRoleColor = (role?: string) => {
    return role === 'director' ? 'bg-blue-500 text-white' : 'bg-purple-500 text-white';
  };

  return (
    <Card className="p-4 shadow-sm border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" className="px-4" onClick={goToToday}>
            Aujourd'hui
          </Button>
          <Button variant="outline" size="icon" onClick={goToNextWeek}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <h3 className="font-bold text-lg text-slate-800">
          {format(weekStart, 'd MMMM', { locale: fr })} — {format(addDays(weekStart, 6), 'd MMMM yyyy', { locale: fr })}
        </h3>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto border rounded-xl bg-slate-50/30">
        <div className="min-w-[850px] p-4">
          {/* Jours de la semaine */}
          <div className="grid grid-cols-8 gap-3 mb-4">
            <div className="text-sm font-medium text-muted-foreground"></div>
            {weekDays.map((day) => {
              const isToday = isSameDay(day, new Date());
              return (
                <div key={day.toISOString()} className="text-center">
                  <div className={`text-xs uppercase tracking-wider mb-1 ${isToday ? 'text-blue-600 font-bold' : 'text-slate-500'}`}>
                    {format(day, 'EEE', { locale: fr })}
                  </div>
                  <div className={`text-2xl h-10 w-10 flex items-center justify-center mx-auto rounded-full ${isToday ? 'bg-blue-600 text-white' : 'text-slate-800'}`}>
                    {format(day, 'd')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Grille des heures */}
          <div className="space-y-2">
            {hours.map((hour) => (
              <div key={hour} className="grid grid-cols-8 gap-3">
                <div className="text-xs font-semibold text-slate-400 text-right pr-2 pt-3">
                  {hour}h00
                </div>
                {weekDays.map((day) => {
                  const slotAppointments = getAppointmentsForSlot(day, hour);

                  return (
                    <div
                      key={`${day.toISOString()}-${hour}`}
                      className="min-h-[70px] border border-slate-100 rounded-lg p-1.5 bg-white shadow-sm hover:border-blue-200 transition-colors"
                    >
                      {slotAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          onClick={() => onAppointmentClick?.(apt)}
                          className={`text-[10px] p-2 rounded-md mb-1 cursor-pointer transition-transform active:scale-95 shadow-sm ${getRoleColor(apt.createdBy)}`}
                        >
                          <div className="font-bold truncate">{apt.title}</div>
                          <div className="opacity-80 font-mono">
                            {format(parseISO(apt.start), 'HH:mm')}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}