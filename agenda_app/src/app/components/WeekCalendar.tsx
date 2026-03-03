import { Appointment } from '../types/appointment';
import { Card } from './ui/card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { addDays, startOfWeek, format, isSameDay, parseISO, getHours, getMinutes, addMinutes } from 'date-fns';
import { fr } from 'date-fns/locale';

interface WeekCalendarProps {
  appointments: Appointment[];
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onAppointmentClick?: (appointment: Appointment) => void;
}

const HOUR_HEIGHT = 80; // Hauteur d'une heure en pixels (tu peux ajuster pour zoomer/dézoomer)
const START_HOUR = 8;   // Le calendrier commence à 8h

export function WeekCalendar({ appointments, currentDate, onDateChange, onAppointmentClick }: WeekCalendarProps) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const hours = Array.from({ length: 13 }, (_, i) => i + START_HOUR); // 8h à 20h

  // --- Fonctions de Navigation ---
  const goToPreviousWeek = () => onDateChange(addDays(currentDate, -7));
  const goToNextWeek = () => onDateChange(addDays(currentDate, 7));
  const goToToday = () => onDateChange(new Date());

  const getRoleColor = (role?: string) => {
    return role === 'director' ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-purple-500 text-white hover:bg-purple-600';
  };

  return (
    <Card className="p-4 shadow-sm border-slate-200">
      {/* Header Navigation */}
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

      {/* Calendar Grid & Events */}
      <div className="overflow-x-auto border rounded-xl bg-slate-50/30">
        <div className="min-w-[850px] p-4">
          
          {/* Ligne d'en-tête : Jours de la semaine (décalée pour laisser la place aux heures) */}
          <div className="flex ml-16 mb-4">
            {weekDays.map((day) => {
              const isToday = isSameDay(day, new Date());
              return (
                <div key={day.toISOString()} className="flex-1 text-center">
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

          {/* Corps du calendrier : Heures (gauche) + Colonnes des jours (droite) */}
          <div className="flex border-t border-l border-slate-200 bg-white rounded-lg overflow-hidden shadow-sm">
            
            {/* Colonne des Heures */}
            <div className="w-16 shrink-0 bg-slate-50 border-r border-slate-200">
              {hours.map(hour => (
                <div 
                  key={hour} 
                  style={{ height: `${HOUR_HEIGHT}px` }} 
                  className="text-xs font-semibold text-slate-400 text-right pr-2 pt-2 border-b border-slate-200/50 box-border"
                >
                  {hour}h00
                </div>
              ))}
            </div>

            {/* Grille des Jours (7 colonnes) */}
            <div className="flex-1 grid grid-cols-7">
              {weekDays.map(day => {
                // 1. Filtrer les événements pour ce jour précis
                const dayEvents = appointments.filter(apt => isSameDay(parseISO(apt.start), day));

                return (
                  <div key={day.toISOString()} className="relative border-r border-slate-200/50">
                    
                    {/* Dessin des lignes horizontales vides en fond */}
                    {hours.map(hour => (
                      <div 
                        key={hour} 
                        style={{ height: `${HOUR_HEIGHT}px` }} 
                        className="border-b border-slate-200/50 box-border" 
                      />
                    ))}

                    {/* Affichage Absolu des Événements par-dessus */}
                    {dayEvents.map(apt => {
                      const startDate = parseISO(apt.start);
                      // Sécurité : si l'événement n'a pas de fin, on lui donne 45min par défaut
                      const endDate = apt.end ? parseISO(apt.end) : addMinutes(startDate, 45);

                      // Calculs mathématiques pour la position
                      const startMinutes = getHours(startDate) * 60 + getMinutes(startDate);
                      const endMinutes = getHours(endDate) * 60 + getMinutes(endDate);
                      const gridStartMinutes = START_HOUR * 60;

                      // Top = nb de minutes depuis 8h * (hauteur_pixel_par_minute)
                      const topPosition = ((startMinutes - gridStartMinutes) / 60) * HOUR_HEIGHT;
                      
                      // Hauteur = durée en minutes * (hauteur_pixel_par_minute)
                      const durationMinutes = endMinutes - startMinutes;
                      const elementHeight = (durationMinutes / 60) * HOUR_HEIGHT;

                      return (
                        <div
                          key={apt.id}
                          onClick={() => onAppointmentClick?.(apt)}
                          style={{ 
                            top: `${topPosition}px`, 
                            height: `${elementHeight}px` 
                          }}
                          className={`absolute left-1 right-1 rounded-md p-1.5 overflow-hidden shadow-sm cursor-pointer transition-transform active:scale-95 ${getRoleColor(apt.createdBy)}`}
                        >
                          <div className="text-xs font-bold leading-tight truncate">
                            {apt.title}
                          </div>
                          {elementHeight >= 40 && ( // Masque l'heure si la case est trop petite
                            <div className="text-[10px] opacity-90 mt-0.5 font-mono">
                              {format(startDate, 'HH:mm')} - {format(endDate, 'HH:mm')}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      </div>
    </Card>
  );
}