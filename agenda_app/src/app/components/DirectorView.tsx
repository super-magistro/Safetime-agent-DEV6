import { useState } from 'react';
import { useAppointments } from '../hooks/useAppointments';
import { AppointmentForm } from './AppointmentForm';
import { WeekCalendar } from './WeekCalendar';
import { QuickAgendaView } from './QuickAgendaView';
import { HistoryPanel } from './HistoryPanel';
import { AIChat } from './AIChat'; // <--- Nouvel Import
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, Eye, Bot, Sparkles, Plus } from 'lucide-react'; // Icônes IA
import { format, addDays } from 'date-fns';

export function DirectorView() {
  const {
    appointments,
    history,
    addAppointment,
    deleteAppointment,
    updateAppointment,
    checkConflict,
    getAppointmentsByDate,
    getAppointmentsByDateRange,
  } = useAppointments();

  const [showForm, setShowForm] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState('quick');

  const todayAppointments = getAppointmentsByDate(format(new Date(), 'yyyy-MM-dd'));
  const upcomingAppointments = getAppointmentsByDateRange(
    format(new Date(), 'yyyy-MM-dd'),
    format(addDays(new Date(), 7), 'yyyy-MM-dd')
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vue Dirigeante</h1>
          <p className="text-muted-foreground">Pilotez votre emploi du temps avec l'aide de l'IA</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" /> Nouveau RDV
        </Button>
      </div>

      {/* Quick Stats - On garde tout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-600 font-medium">Aujourd'hui</p>
          <p className="text-2xl font-bold text-blue-900">{todayAppointments.length}</p>
          <p className="text-sm text-blue-700">rendez-vous</p>
        </div>
        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <p className="text-sm text-purple-600 font-medium">Cette semaine</p>
          <p className="text-2xl font-bold text-purple-900">{upcomingAppointments.length}</p>
          <p className="text-sm text-purple-700">rendez-vous</p>
        </div>
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-600 font-medium">Total</p>
          <p className="text-2xl font-bold text-green-900">{appointments.length}</p>
          <p className="text-sm text-green-700">rendez-vous</p>
        </div>
      </div>

      {/* Formulaire modal si besoin */}
      {showForm && (
        <AppointmentForm
          userRole="director"
          onSubmit={(apt) => {
            addAppointment(apt);
            setShowForm(false);
          }}
          checkConflict={checkConflict}
          onClose={() => setShowForm(false)}
        />
      )}

      {/* Navigation par Onglets - Mise à jour à 3 colonnes */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="quick">
            <Eye className="w-4 h-4 mr-2" />
            Vue rapide
          </TabsTrigger>
          <TabsTrigger value="calendar">
            <Calendar className="w-4 h-4 mr-2" />
            Calendrier
          </TabsTrigger>
          <TabsTrigger value="assistant" className="text-blue-600 data-[state=active]:bg-blue-50">
            <Sparkles className="w-4 h-4 mr-2" />
            Assistant IA
          </TabsTrigger>
        </TabsList>

        {/* --- VUE RAPIDE --- */}
        <TabsContent value="quick" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <QuickAgendaView
              appointments={todayAppointments}
              title="Aujourd'hui"
            />
            <QuickAgendaView
              appointments={upcomingAppointments.slice(0, 5)}
              title="Prochains rendez-vous"
            />
          </div>
        </TabsContent>

        {/* --- CALENDRIER --- */}
        <TabsContent value="calendar" className="mt-6">
          <WeekCalendar
            appointments={appointments}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
          />
        </TabsContent>

        {/* --- NOUVEL ONGLET : ASSISTANT IA --- */}
        <TabsContent value="assistant" className="mt-6">
          <div className="flex justify-center">
            {/* On passe checkConflict au chat pour qu'il puisse simuler la logique IA plus tard */}
            <AIChat />
          </div>
        </TabsContent>

        {/* Historique caché mais accessible via l'état activeTab si tu changes le bouton ailleurs */}
        <TabsContent value="history" className="mt-6">
          <HistoryPanel history={history} />
        </TabsContent>
      </Tabs>
    </div>
  );
}