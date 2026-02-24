import { Appointment } from '../types/appointment';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { addDays, startOfWeek, format, isSameDay } from 'date-fns';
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
  
  const hours = Array.from({ length: 13 }, (_, i) => i + 8); // 8h to 20h

  const goToPreviousWeek = () => {
    onDateChange(addDays(currentDate, -7));
  };

  const goToNextWeek = () => {
    onDateChange(addDays(currentDate, 7));
  };

  const goToToday = () => {
    onDateChange(new Date());
  };

  const getAppointmentsForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return appointments.filter(apt => apt.date === dateStr);
  };

  const getRoleColor = (role: string) => {
    return role === 'director' ? 'bg-blue-500 text-white' : 'bg-purple-500 text-white';
  };

  return (
    <Card className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={goToToday}>
            Aujourd'hui
          </Button>
          <Button variant="outline" size="sm" onClick={goToNextWeek}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <h3 className="font-semibold">
          {format(weekStart, 'd MMM', { locale: fr })} - {format(addDays(weekStart, 6), 'd MMM yyyy', { locale: fr })}
        </h3>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Days header */}
          <div className="grid grid-cols-8 gap-2 mb-2">
            <div className="text-sm font-medium text-muted-foreground"></div>
            {weekDays.map((day) => {
              const isToday = isSameDay(day, new Date());
              return (
                <div
                  key={day.toISOString()}
                  className={`text-center p-2 rounded ${isToday ? 'bg-blue-100 font-semibold' : ''}`}
                >
                  <div className="text-sm">{format(day, 'EEE', { locale: fr })}</div>
                  <div className={`text-xl ${isToday ? 'text-blue-600' : ''}`}>
                    {format(day, 'd')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Time slots */}
          <div className="space-y-1">
            {hours.map((hour) => (
              <div key={hour} className="grid grid-cols-8 gap-2">
                <div className="text-sm text-muted-foreground text-right pr-2 pt-2">
                  {hour}:00
                </div>
                {weekDays.map((day) => {
                  const dayAppointments = getAppointmentsForDay(day);
                  const hourAppointments = dayAppointments.filter((apt) => {
                    const startHour = parseInt(apt.startTime.split(':')[0]);
                    return startHour === hour;
                  });

                  return (
                    <div
                      key={`${day.toISOString()}-${hour}`}
                      className="min-h-[60px] border rounded p-1 bg-white hover:bg-gray-50 relative"
                    >
                      {hourAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          onClick={() => onAppointmentClick?.(apt)}
                          className={`text-xs p-1 rounded mb-1 cursor-pointer hover:opacity-80 ${getRoleColor(apt.createdBy)}`}
                        >
                          <div className="font-medium truncate">{apt.title}</div>
                          <div className="opacity-90">{apt.startTime}</div>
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

      {/* Legend */}
      <div className="mt-4 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-500"></div>
          <span>Dirigeant</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-purple-500"></div>
          <span>Secrétaire</span>
        </div>
      </div>
    </Card>
  );
}
