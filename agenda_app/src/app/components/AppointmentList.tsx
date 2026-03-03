import { Appointment } from '../types/appointment';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, Clock, MapPin, Users, Trash2, User, CheckCircle2, AlertCircle, XCircle, ToggleRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface AppointmentListProps {
  appointments: Appointment[];
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, newStatus: 'confirmed' | 'tentative' | 'cancelled') => void;
  showDate?: boolean;
  userRole?: 'director' | 'secretary';
}

export function AppointmentList({ appointments, onDelete, onStatusChange, showDate = true, userRole }: AppointmentListProps) {
  if (appointments.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center text-muted-foreground">
          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p>Aucun rendez-vous pour cette période</p>
        </CardContent>
      </Card>
    );
  }

  // --- Helpers mis à jour ---
  const getRoleLabel = (role?: string) => role === 'director' ? 'Dirigeant' : 'Secrétaire';
  
  const getRoleBadgeColor = (role?: string) => 
    role === 'director' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-purple-50 text-purple-700 border-purple-200';

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'tentative': return <AlertCircle className="w-4 h-4 text-amber-500" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <ToggleRight className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-4">
      {appointments.map((appointment) => {
        // On parse les dates ISO une seule fois par carte
        const startDate = parseISO(appointment.start);
        const endDate = parseISO(appointment.end);

        return (
          <Card key={appointment.id} className="hover:shadow-lg transition-all border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-lg font-bold truncate">{appointment.title}</CardTitle>
                    <Badge variant="outline" className={getStatusBadgeColor(appointment.status)}>
                      {appointment.status === 'confirmed' ? 'Confirmé' : 'À confirmer'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`${getRoleBadgeColor(appointment.createdBy)} flex items-center gap-1`}>
                      <User className="w-3 h-3" />
                      {getRoleLabel(appointment.createdBy)}
                    </Badge>
                  </div>
                </div>
                {onDelete && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(appointment.id)}
                    className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Affichage de la Date et Heure combinées via les champs start/end */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2 font-medium">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  <span>{format(startDate, 'EEEE d MMMM yyyy', { locale: fr })}</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span>{format(startDate, 'HH:mm')} - {format(endDate, 'HH:mm')}</span>
                </div>
              </div>

              {appointment.location && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{appointment.location}</span>
                </div>
              )}

              {appointment.description && (
                <p className="text-sm bg-slate-50 p-3 rounded-lg border text-slate-600 italic">
                  "{appointment.description}"
                </p>
              )}

              {/* Sélecteur de statut pour la secrétaire */}
              {onStatusChange && userRole === 'secretary' && (
                <div className="mt-4 pt-4 border-t flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(appointment.status)}
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Mettre à jour le statut</span>
                  </div>
                  <Select
                    onValueChange={(value) => onStatusChange(appointment.id, value as any)}
                    value={appointment.status}
                  >
                    <SelectTrigger className="w-[160px] h-9 shadow-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="confirmed">✅ Confirmé</SelectItem>
                      <SelectItem value="tentative">⏳ À confirmer</SelectItem>
                      <SelectItem value="cancelled">❌ Annuler</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// Helper additionnel pour le style des badges de statut
function getStatusBadgeColor(status: string) {
  switch (status) {
    case 'confirmed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'tentative': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-slate-100';
  }
}