import { useState } from 'react';
import { Appointment } from '../types/appointment';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CheckCircle2, XCircle, Search } from 'lucide-react';

interface AvailabilityCheckProps {
  checkConflict: (date: string, startTime: string, endTime: string) => Appointment | null;
}

export function AvailabilityCheck({ checkConflict }: AvailabilityCheckProps) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [checkResult, setCheckResult] = useState<{ available: boolean; conflict?: Appointment } | null>(null);

  const handleCheck = () => {
    if (startTime >= endTime) {
      return;
    }

    const conflict = checkConflict(date, startTime, endTime);
    setCheckResult({
      available: conflict === null,
      conflict: conflict || undefined,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="w-5 h-5" />
          Vérifier la disponibilité
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="check-date">Date</Label>
            <Input
              id="check-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setCheckResult(null);
              }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="check-start">Heure de début</Label>
            <Input
              id="check-start"
              type="time"
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                setCheckResult(null);
              }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="check-end">Heure de fin</Label>
            <Input
              id="check-end"
              type="time"
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value);
                setCheckResult(null);
              }}
            />
          </div>
        </div>

        <Button onClick={handleCheck} className="w-full">
          <Search className="w-4 h-4 mr-2" />
          Vérifier
        </Button>

        {checkResult && (
          <div className="mt-4">
            {checkResult.available ? (
              <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-900">Créneau disponible</p>
                  <p className="text-sm text-green-700">
                    Vous pouvez ajouter un rendez-vous à cette heure
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <p className="font-medium text-red-900">Créneau occupé</p>
                </div>
                {checkResult.conflict && (
                  <div className="mt-2 p-3 bg-white rounded border border-red-100">
                    <p className="font-medium text-sm">{checkResult.conflict.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {checkResult.conflict.startTime} - {checkResult.conflict.endTime}
                    </p>
                    <Badge variant="outline" className="mt-2">
                      Créé par {checkResult.conflict.createdBy === 'director' ? 'Dirigeant' : 'Secrétaire'}
                    </Badge>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
