import { useState } from 'react';
import { UserRole, Appointment, AppointmentStatus, ConflictResponse } from '../types/appointment';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { AlertCircle, Plus, X, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

interface AppointmentFormProps {
  userRole: UserRole;
  onSubmit: (appointment: Omit<Appointment, 'id' | 'createdAt'>) => void;
  // La signature change pour accepter des ISO strings et retourner une Promise
  checkConflict: (start: string, end: string) => Promise<ConflictResponse>;
  onClose?: () => void;
}

export function AppointmentForm({ userRole, onSubmit, checkConflict, onClose }: AppointmentFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [status, setStatus] = useState<AppointmentStatus>('confirmed');
  
  const [isChecking, setIsChecking] = useState(false);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setConflictMsg(null);
    setIsChecking(true);

    // 1. Validation de base
    if (!title.trim()) {
      setError('Le titre est obligatoire');
      setIsChecking(false);
      return;
    }

    if (startTime >= endTime) {
      setError('L\'heure de fin doit être après l\'heure de début');
      setIsChecking(false);
      return;
    }

    // 2. Préparation des dates ISO pour GraphQL
    const startISO = `${date}T${startTime}:00Z`;
    const endISO = `${date}T${endTime}:00Z`;

    try {
      // 3. Appel asynchrone au serveur pour vérifier les conflits
      const conflictRes = await checkConflict(startISO, endISO);
      
      if (conflictRes.level !== 'none') {
        setConflictMsg(conflictRes.message);
        setIsChecking(false);
        return;
      }

      // 4. Soumission si tout est OK
      onSubmit({
        title,
        description,
        start: startISO,
        end: endISO,
        status,
        createdBy: userRole,
      });

      if (onClose) onClose();
    } catch (err) {
      setError("Erreur lors de la vérification des disponibilités.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <Card className="shadow-xl border-blue-100">
      <CardHeader className="flex flex-row items-center justify-between border-b bg-slate-50/50">
        <CardTitle className="flex items-center gap-2 text-blue-600 text-lg">
          <Plus className="w-5 h-5" />
          Planifier un rendez-vous
        </CardTitle>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <X className="w-4 h-4" />
          </Button>
        )}
      </CardHeader>
      
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {conflictMsg && (
            <Alert className="bg-amber-50 border-amber-200 text-amber-800">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription>
                <strong>Attention Conflit :</strong> {conflictMsg}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label htmlFor="title" className="font-semibold">Objet du RDV *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ex: Point budget hebdomadaire"
                className="focus-visible:ring-blue-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date" className="font-semibold">Date *</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="startTime" className="font-semibold">Début</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime" className="font-semibold">Fin</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="font-semibold">Statut</Label>
            <RadioGroup value={status} onValueChange={(v: AppointmentStatus) => setStatus(v)} className="flex gap-4">
              <div className="flex items-center space-x-2 bg-white border px-3 py-2 rounded-lg">
                <RadioGroupItem value="confirmed" id="confirmed" />
                <Label htmlFor="confirmed">Confirmé</Label>
              </div>
              <div className="flex items-center space-x-2 bg-white border px-3 py-2 rounded-lg">
                <RadioGroupItem value="tentative" id="tentative" />
                <Label htmlFor="tentative">Provisoire</Label>
              </div>
            </RadioGroup>
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 h-12" disabled={isChecking}>
            {isChecking ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Vérification du calendrier...
              </>
            ) : (
              "Enregistrer le rendez-vous"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}