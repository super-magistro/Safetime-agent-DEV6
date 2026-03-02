import { useState } from 'react';
import { Appointment, ConflictResponse } from '../types/appointment';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CheckCircle2, XCircle, Search, Loader2 } from 'lucide-react';

interface AvailabilityCheckProps {
  // La signature correspond maintenant à notre hook async
  checkConflict: (start: string, end: string) => Promise<ConflictResponse>;
}

export function AvailabilityCheck({ checkConflict }: AvailabilityCheckProps) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [isChecking, setIsChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{ available: boolean; message?: string } | null>(null);

  const handleCheck = async () => {
    if (startTime >= endTime) return;

    setIsChecking(true);
    
    // Conversion en ISO pour le serveur
    const startISO = `${date}T${startTime}:00Z`;
    const endISO = `${date}T${endTime}:00Z`;

    try {
      const result = await checkConflict(startISO, endISO);
      setCheckResult({
        available: result.level === 'none',
        message: result.message
      });
    } catch (error) {
      console.error("Erreur lors de la vérification", error);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <Card className="shadow-sm border-slate-200">
      <CardHeader className="bg-slate-50/50 border-b pb-3">
        <CardTitle className="flex items-center gap-2 text-slate-700 text-lg">
          <Search className="w-5 h-5 text-blue-500" />
          Vérifier la disponibilité
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="check-date" className="text-xs font-bold uppercase text-slate-500">Date</Label>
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
            <Label htmlFor="check-start" className="text-xs font-bold uppercase text-slate-500">Début</Label>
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
            <Label htmlFor="check-end" className="text-xs font-bold uppercase text-slate-500">Fin</Label>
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

        <Button 
          onClick={handleCheck} 
          className="w-full bg-slate-800 hover:bg-slate-900" 
          disabled={isChecking}
        >
          {isChecking ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Search className="w-4 h-4 mr-2" />
          )}
          Interroger l'agenda
        </Button>

        {checkResult && (
          <div className="mt-4 animate-in fade-in slide-in-from-top-2">
            {checkResult.available ? (
              <div className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-900 text-sm">Créneau libre</p>
                  <p className="text-xs text-emerald-700 mt-1">
                    L'agenda est vide sur cette période.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-amber-600" />
                  <p className="font-bold text-amber-900 text-sm">Conflit détecté</p>
                </div>
                <div className="mt-2 p-3 bg-white/80 rounded-lg border border-amber-100 shadow-sm">
                  <p className="text-sm text-slate-700 font-medium italic">
                    {checkResult.message}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}