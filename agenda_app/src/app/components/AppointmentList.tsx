import { Appointment } from '../types/appointment';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, Clock, MapPin, Users, Trash2, User, CheckCircle2, AlertCircle, XCircle, ToggleRight } from 'lucide-react';
import { format } from 'date-fns';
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
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Aucun rendez-vous pour cette période
        </CardContent>
      </Card>
    );
  }

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleLabel = (role: string) => {
    return role === 'director' ? 'Dirigeant' : 'Secrétaire';
  };

  const getRoleBadgeColor = (role: string) => {
    return role === 'director' ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-purple-100 text-purple-800 border-purple-200';
  };

  const getStatusIcon = (status: 'confirmed' | 'tentative' | 'cancelled') => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'tentative':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <ToggleRight className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: 'confirmed' | 'tentative' | 'cancelled') => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'tentative':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-3">
      {appointments.map((appointment) => (
        <Card key={appointment.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <CardTitle className="text-lg">{appointment.title}</CardTitle>
                  {appointment.priority && (
                    <Badge variant="outline" className={getPriorityColor(appointment.priority)}>
                      {appointment.priority === 'high' ? 'Haute' : appointment.priority === 'medium' ? 'Moyenne' : 'Basse'}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="outline" className={getRoleBadgeColor(appointment.createdBy)}>
                    <User className="w-3 h-3 mr-1" />
                    {getRoleLabel(appointment.createdBy)}
                  </Badge>
                </div>
              </div>
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(appointment.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {showDate && (
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span>{format(new Date(appointment.date), 'EEEE d MMMM yyyy', { locale: fr })}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span>{appointment.startTime} - {appointment.endTime}</span>
            </div>
            {appointment.location && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>{appointment.location}</span>
              </div>
            )}
            {appointment.participants && (
              <div className="flex items-center gap-2 text-sm">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span>{appointment.participants}</span>
              </div>
            )}
            {appointment.description && (
              <p className="text-sm text-muted-foreground mt-2 pt-2 border-t">
                {appointment.description}
              </p>
            )}
            {onStatusChange && userRole && (
              <div className="mt-2 pt-2 border-t">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(appointment.status)}
                    <span className="text-sm font-medium">Statut:</span>
                  </div>
                  <Select
                    onValueChange={(value) => onStatusChange(appointment.id, value as 'confirmed' | 'tentative' | 'cancelled')}
                    value={appointment.status}
                  >
                    <SelectTrigger className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="confirmed">✅ Confirmé</SelectItem>
                      <SelectItem value="tentative">⏳ À confirmer</SelectItem>
                      <SelectItem value="cancelled">❌ Annulé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}