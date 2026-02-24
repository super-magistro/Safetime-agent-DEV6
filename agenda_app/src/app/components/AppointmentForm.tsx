import { useState } from 'react';
import { UserRole, Appointment, AppointmentStatus } from '../types/appointment';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { AlertCircle, Plus, X } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

interface AppointmentFormProps {
  userRole: UserRole;
  onSubmit: (appointment: Omit<Appointment, 'id' | 'createdAt'>) => void;
  checkConflict: (date: string, startTime: string, endTime: string) => Appointment | null;
  onClose?: () => void;
}

export function AppointmentForm({ userRole, onSubmit, checkConflict, onClose }: AppointmentFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [status, setStatus] = useState<AppointmentStatus>('confirmed');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [location, setLocation] = useState('');
  const [participants, setParticipants] = useState('');
  const [conflict, setConflict] = useState<Appointment | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setConflict(null);

    // Validation
    if (!title.trim()) {
      setError('Le titre est obligatoire');
      return;
    }

    if (startTime >= endTime) {
      setError('L\'heure de fin doit être après l\'heure de début');
      return;
    }

    // Check for conflicts
    const conflictingAppointment = checkConflict(date, startTime, endTime);
    if (conflictingAppointment) {
      setConflict(conflictingAppointment);
      return;
    }

    // Submit
    onSubmit({
      title,
      description,
      date,
      startTime,
      endTime,
      status,
      priority,
      location,
      participants,
      createdBy: userRole,
    });

    // Reset form
    setTitle('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setStartTime('09:00');
    setEndTime('10:00');
    setStatus('confirmed');
    setPriority('medium');
    setLocation('');
    setParticipants('');
    
    if (onClose) onClose();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Nouveau rendez-vous
        </CardTitle>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {conflict && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Conflit détecté !</strong> Un rendez-vous existe déjà : "{conflict.title}" de {conflict.startTime} à {conflict.endTime}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Titre *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Réunion conseil d'administration"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Détails du rendez-vous..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startTime">Heure de début *</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">Heure de fin *</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Statut du rendez-vous</Label>
            <RadioGroup value={status} onValueChange={(value: AppointmentStatus) => setStatus(value)} className="space-y-2">
              <div className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                <RadioGroupItem value="confirmed" id="status-confirmed" />
                <Label htmlFor="status-confirmed" className="cursor-pointer flex-1">
                  <span className="font-medium">Confirmé</span>
                  <p className="text-xs text-muted-foreground">Rendez-vous définitif</p>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                <RadioGroupItem value="tentative" id="status-tentative" />
                <Label htmlFor="status-tentative" className="cursor-pointer flex-1">
                  <span className="font-medium">À confirmer</span>
                  <p className="text-xs text-muted-foreground">Rendez-vous provisoire, en attente de confirmation</p>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                <RadioGroupItem value="cancelled" id="status-cancelled" />
                <Label htmlFor="status-cancelled" className="cursor-pointer flex-1">
                  <span className="font-medium">Annulé</span>
                  <p className="text-xs text-muted-foreground">Rendez-vous annulé</p>
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Priorité</Label>
            <Select value={priority} onValueChange={(value: 'low' | 'medium' | 'high') => setPriority(value)}>
              <SelectTrigger id="priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Basse</SelectItem>
                <SelectItem value="medium">Moyenne</SelectItem>
                <SelectItem value="high">Haute</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Lieu</Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Salle de réunion A, Visioconférence..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="participants">Participants</Label>
            <Input
              id="participants"
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              placeholder="Jean Dupont, Marie Martin..."
            />
          </div>

          <Button type="submit" className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Ajouter le rendez-vous
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}