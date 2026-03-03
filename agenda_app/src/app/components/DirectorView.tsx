import { useState } from 'react';
import { useAppointments } from '../hooks/useAppointments';
import { AppointmentForm } from './AppointmentForm';
import { WeekCalendar } from './WeekCalendar';
import { QuickAgendaView } from './QuickAgendaView';
import { HistoryPanel } from './HistoryPanel';
import { AIChat } from './AIChat';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, Eye, Sparkles, Plus } from 'lucide-react';
import { isSameDay, parseISO, isWithinInterval, startOfDay, endOfDay, addDays } from 'date-fns';

export function DirectorView() {
  const {
    appointments,
    history,
    addAppointment,
    checkConflict,
    refresh // Ajouté dans le hook précédemment pour forcer la mise à jour après l'IA
  } = useAppointments();

  const [showForm, setShowForm] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState('quick');

  // --- LOGIQUE DE FILTRAGE ISO ---
  const today = new Date();
  
  const todayAppointments = appointments.filter(apt => 
    isSameDay(parseISO(apt.start), today)
  ).sort((a, b) => a.start.localeCompare(b.start));

  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = parseISO(apt.start);
    return isWithinInterval(aptDate, {
      start: startOfDay(today),
      end: endOfDay(addDays(today, 7))
    });
  }).sort((a, b) => a.start.localeCompare(b.start));

  return (
    <div className="space-y-6">
      {/* Header avec une touche de style "Premium" pour le dirigeant */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Vue Dirigeante</h1>
          <p className="text-muted-foreground font-medium italic">Votre agenda intelligent, assisté par SafeTime AI</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200">
          <Plus className="w-4 h-4 mr-2" /> Nouveau RDV
        </Button>
      </div>

      {/* Quick Stats dynamiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Aujourd'hui" count={todayAppointments.length} icon={<Calendar className="text-blue-500" />} color="blue" />
        <StatCard title="7 prochains jours" count={upcomingAppointments.length} icon={<Eye className="text-purple-500" />} color="purple" />
        <StatCard title="Total Agenda" count={appointments.length} icon={<Sparkles className="text-amber-500" />} color="amber" />
      </div>

      {showForm && (
        <div className="mb-6">
          <AppointmentForm
            userRole="director"
            onSubmit={async (apt) => {
              await addAppointment(apt);
              setShowForm(false);
            }}
            checkConflict={checkConflict}
            onClose={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Navigation par Onglets */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="quick" className="rounded-lg">
            <Eye className="w-4 h-4 mr-2" /> Vue rapide
          </TabsTrigger>
          <TabsTrigger value="calendar" className="rounded-lg">
            <Calendar className="w-4 h-4 mr-2" /> Calendrier
          </TabsTrigger>
          <TabsTrigger value="assistant" className="rounded-lg text-blue-600 data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Sparkles className="w-4 h-4 mr-2" /> Assistant IA
          </TabsTrigger>
        </TabsList>

        {/* CONTENU : VUE RAPIDE */}
        <TabsContent value="quick" className="mt-6 animate-in fade-in slide-in-from-bottom-2">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <QuickAgendaView appointments={todayAppointments} title="Focus : Aujourd'hui" />
            <QuickAgendaView appointments={upcomingAppointments.slice(0, 5)} title="À venir cette semaine" />
          </div>
        </TabsContent>

        {/* CONTENU : CALENDRIER */}
        <TabsContent value="calendar" className="mt-6">
          <WeekCalendar
            appointments={appointments}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
          />
        </TabsContent>

        {/* CONTENU : ASSISTANT IA */}
        <TabsContent value="assistant" className="mt-6">
          <div className="flex flex-col items-center">
            <AIChat onMessageSent={refresh} />
            <p className="mt-4 text-xs text-muted-foreground">
              L'IA synchronisera automatiquement les modifications sur vos autres onglets.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <HistoryPanel history={history} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Sous-composant pour les cartes de stats
function StatCard({ title, count, icon, color }: any) {
  const themes: any = {
    blue: "bg-blue-50 border-blue-200",
    purple: "bg-purple-50 border-purple-200",
    amber: "bg-amber-50 border-amber-200"
  };
  return (
    <div className={`p-5 border-2 rounded-2xl ${themes[color]} flex items-center justify-between shadow-sm`}>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">{title}</p>
        <p className="text-3xl font-black text-slate-900">{count}</p>
      </div>
      <div className="p-3 bg-white rounded-xl shadow-inner">{icon}</div>
    </div>
  );
}