import { useState } from 'react';
import { useAppointments } from '../hooks/useAppointments';
import { AppointmentForm } from './AppointmentForm';
import { AppointmentList } from './AppointmentList';
import { WeekCalendar } from './WeekCalendar';
import { HistoryPanel } from './HistoryPanel';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, List, Plus, Eye, History } from 'lucide-react';
import { format, addDays, isSameDay, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';

export function SecretaryView() {
  const {
    appointments,
    history,
    addAppointment,
    deleteAppointment,
    updateAppointment,
    checkConflict,
  } = useAppointments();

  const [showForm, setShowForm] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState('calendar');

  // --- NOUVELLE LOGIQUE DE FILTRAGE (ISO Compatible) ---
  
  const today = new Date();
  
  const todayAppointments = appointments.filter(apt => 
    isSameDay(parseISO(apt.start), today)
  );

  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = parseISO(apt.start);
    return isWithinInterval(aptDate, {
      start: startOfDay(today),
      end: endOfDay(addDays(today, 7))
    });
  }).sort((a, b) => a.start.localeCompare(b.start));

  const directorAppointments = appointments.filter(apt => apt.createdBy === 'director');
  const secretaryAppointments = appointments.filter(apt => apt.createdBy === 'secretary');

  const handleStatusChange = (id: string, newStatus: 'confirmed' | 'tentative' | 'cancelled') => {
    updateAppointment(id, { status: newStatus });
  };

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vue Secrétaire</h1>
          <p className="text-muted-foreground font-medium">Flux en direct de l'agenda - Synchronisé avec l'IA</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="lg" className="shadow-md">
          <Plus className="w-5 h-5 mr-2" />
          Nouveau RDV
        </Button>
      </div>

      {/* Grid de Stats (Valeurs réelles issues de GraphQL) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Aujourd'hui" count={todayAppointments.length} color="blue" />
        <StatCard title="7 prochains jours" count={upcomingAppointments.length} color="purple" />
        <StatCard title="Ajoutés par le Dirigeant" count={directorAppointments.length} color="blue" light />
        <StatCard title="Ajoutés par vous" count={secretaryAppointments.length} color="purple" light />
      </div>

      {/* Indicateur de Synchro */}
      <Card className="bg-emerald-50 border-emerald-200 shadow-sm">
        <CardContent className="py-3">
          <div className="flex items-center gap-3">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </div>
            <p className="text-sm text-emerald-800 font-semibold">
              Canal de synchronisation Apollo actif
            </p>
            <Badge variant="secondary" className="ml-auto bg-white text-emerald-700 border-emerald-200">
              <Eye className="w-3 h-3 mr-1" />
              Lecture/Écriture
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Formulaire Modal/Overlay */}
      {showForm && (
        <div className="border-2 border-blue-200 rounded-xl overflow-hidden shadow-2xl">
           <AppointmentForm
            userRole="secretary"
            onSubmit={(apt) => {
              addAppointment(apt);
              setShowForm(false);
            }}
            // Note: checkConflict est maintenant async, l'AppointmentForm devra le gérer
            checkConflict={checkConflict} 
            onClose={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Tabs avec les nouveaux sélecteurs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-slate-100 p-1">
          <TabsTrigger value="calendar">Calendrier</TabsTrigger>
          <TabsTrigger value="list">Liste complète</TabsTrigger>
          <TabsTrigger value="history">Historique IA</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="pt-4">
          <WeekCalendar
            appointments={appointments}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
          />
        </TabsContent>

        <TabsContent value="list" className="pt-4">
          <div className="space-y-6">
             <AppointmentList
                appointments={upcomingAppointments}
                onDelete={(id) => deleteAppointment(id)}
                onStatusChange={handleStatusChange}
                userRole="secretary"
              />
          </div>
        </TabsContent>
        
        <TabsContent value="history">
          <HistoryPanel history={history} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Petit composant interne pour les stats
function StatCard({ title, count, color, light = false }: any) {
  const colors: any = {
    blue: light ? "bg-blue-100 border-blue-200" : "bg-blue-50 border-blue-100",
    purple: light ? "bg-purple-100 border-purple-200" : "bg-purple-50 border-purple-100"
  };
  return (
    <div className={`p-4 border rounded-xl shadow-sm ${colors[color]}`}>
      <p className="text-xs uppercase tracking-wider font-bold opacity-70">{title}</p>
      <p className="text-3xl font-black mt-1">{count}</p>
    </div>
  );
}