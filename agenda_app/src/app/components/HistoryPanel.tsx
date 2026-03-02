import { AppointmentChange } from '../types/appointment';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { History, Plus, Edit, Trash2, ToggleRight, User } from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ScrollArea } from './ui/scroll-area';

interface HistoryPanelProps {
  history: AppointmentChange[];
}

export function HistoryPanel({ history }: HistoryPanelProps) {
  // --- Helpers de style ---
  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created': return <Plus className="w-3.5 h-3.5" />;
      case 'updated': return <Edit className="w-3.5 h-3.5" />;
      case 'deleted': return <Trash2 className="w-3.5 h-3.5" />;
      case 'status_changed': return <ToggleRight className="w-3.5 h-3.5" />;
      default: return <History className="w-3.5 h-3.5" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'created': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'updated': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'deleted': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'status_changed': return 'bg-amber-50 text-amber-700 border-amber-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getRoleBadge = (role: string) => {
    const isDirector = role === 'director';
    return (
      <Badge variant="secondary" className={`text-[10px] uppercase font-bold ${isDirector ? 'bg-blue-600 text-white' : 'bg-purple-600 text-white'}`}>
        <User className="w-3 h-3 mr-1" />
        {isDirector ? 'Dirigeant' : 'Secrétaire'}
      </Badge>
    );
  };

  if (history.length === 0) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-400">
            <History className="w-5 h-5" />
            Historique
          </CardTitle>
        </CardHeader>
        <CardContent className="py-12 text-center">
          <p className="text-slate-400 italic">Aucune activité enregistrée sur ce serveur.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border-slate-200">
      <CardHeader className="bg-slate-50/50 border-b py-4">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700">
            <History className="w-5 h-5 text-blue-500" />
            Journal d'activité
          </div>
          <Badge variant="outline" className="bg-white text-slate-500">
            {history.length} entrées
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[500px]">
          <div className="divide-y divide-slate-100">
            {history.map((change) => (
              <div key={change.id} className="p-4 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`h-6 ${getActionColor(change.action)}`}>
                        {getActionIcon(change.action)}
                        <span className="ml-1.5 font-bold text-[10px] uppercase tracking-wider">
                          {change.action.replace('_', ' ')}
                        </span>
                      </Badge>
                      {getRoleBadge(change.modifiedBy)}
                    </div>
                    
                    <p className="text-sm font-medium text-slate-800 leading-snug">
                      {change.changes}
                    </p>

                    {change.previousStatus && change.newStatus && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Transition :</span>
                        <Badge variant="secondary" className="text-[9px] bg-slate-100">{change.previousStatus}</Badge>
                        <span className="text-slate-300">→</span>
                        <Badge variant="secondary" className="text-[9px] bg-blue-50 text-blue-600">{change.newStatus}</Badge>
                      </div>
                    )}
                  </div>

                  <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap bg-slate-100 px-2 py-1 rounded">
                    {formatDistanceToNow(parseISO(change.timestamp), {
                      addSuffix: true,
                      locale: fr
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}