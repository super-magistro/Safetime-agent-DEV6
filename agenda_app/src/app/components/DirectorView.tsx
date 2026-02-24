import { useState } from 'react';
import { useAppointments } from '../hooks/useAppointments';
import { AppointmentForm } from './AppointmentForm';
import { AppointmentList } from './AppointmentList';
import { WeekCalendar } from './WeekCalendar';
import { AvailabilityCheck } from './AvailabilityCheck';
import { QuickAgendaView } from './QuickAgendaView';
import { HistoryPanel } from './HistoryPanel';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, List, Plus, Search, Eye, History } from 'lucide-react';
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

  const handleStatusChange = (id: string, newStatus: 'confirmed' | 'tentative' | 'cancelled') => {
    updateAppointment(id, { status: newStatus }, 'director');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vue Dirigeant</h1>
          <p className="text-muted-foreground">Gérez vos rendez-vous et vérifiez votre disponibilité</p>
        </div>
      </div>

      {/* Quick Stats */}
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

      {/* Add Appointment Form */}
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

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="quick">
            <Eye className="w-4 h-4 mr-2" />
            Vue rapide
          </TabsTrigger>
          <TabsTrigger value="calendar">
            <Calendar className="w-4 h-4 mr-2" />
            Calendrier
          </TabsTrigger>
        </TabsList>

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

        <TabsContent value="calendar" className="mt-6">
          <WeekCalendar
            appointments={appointments}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
          />
        </TabsContent>

        <TabsContent value="list" className="mt-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Rendez-vous à venir</h2>
            <AppointmentList
              appointments={upcomingAppointments}
              onDelete={(id) => deleteAppointment(id, 'director')}
              onStatusChange={handleStatusChange}
              userRole="director"
            />
          </div>
        </TabsContent>

        <TabsContent value="availability" className="mt-6">
          <AvailabilityCheck checkConflict={checkConflict} />
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <HistoryPanel history={history} />
        </TabsContent>
      </Tabs>
    </div>
  );
}