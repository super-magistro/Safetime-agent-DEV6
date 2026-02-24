import { useState } from 'react';
import { useAppointments } from '../hooks/useAppointments';
import { AppointmentForm } from './AppointmentForm';
import { AppointmentList } from './AppointmentList';
import { WeekCalendar } from './WeekCalendar';
import { HistoryPanel } from './HistoryPanel';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, List, Plus, Eye, History } from 'lucide-react';
import { format, addDays } from 'date-fns';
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
    getAppointmentsByDate,
    getAppointmentsByDateRange,
  } = useAppointments();

  const [showForm, setShowForm] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState('calendar');

  const todayAppointments = getAppointmentsByDate(format(new Date(), 'yyyy-MM-dd'));
  const upcomingAppointments = getAppointmentsByDateRange(
    format(new Date(), 'yyyy-MM-dd'),
    format(addDays(new Date(), 7), 'yyyy-MM-dd')
  );

  // Filter appointments by creator
  const directorAppointments = appointments.filter(apt => apt.createdBy === 'director');
  const secretaryAppointments = appointments.filter(apt => apt.createdBy === 'secretary');

  const handleStatusChange = (id: string, newStatus: 'confirmed' | 'tentative' | 'cancelled') => {
    updateAppointment(id, { status: newStatus }, 'secretary');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vue Secrétaire</h1>
          <p className="text-muted-foreground">Vision temps réel de l'agenda du dirigeant</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="lg">
          <Plus className="w-5 h-5 mr-2" />
          Nouveau RDV
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
        <div className="p-4 bg-blue-100 border border-blue-300 rounded-lg">
          <p className="text-sm text-blue-700 font-medium">Par le dirigeant</p>
          <p className="text-2xl font-bold text-blue-900">{directorAppointments.length}</p>
          <p className="text-sm text-blue-700">RDV ajoutés</p>
        </div>
        <div className="p-4 bg-purple-100 border border-purple-300 rounded-lg">
          <p className="text-sm text-purple-700 font-medium">Par vous</p>
          <p className="text-2xl font-bold text-purple-900">{secretaryAppointments.length}</p>
          <p className="text-sm text-purple-700">RDV ajoutés</p>
        </div>
      </div>

      {/* Real-time sync indicator */}
      <Card className="bg-green-50 border-green-200">
        <CardContent className="py-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <p className="text-sm text-green-800 font-medium">
              Synchronisation en temps réel active
            </p>
            <Badge variant="outline" className="ml-auto bg-white">
              <Eye className="w-3 h-3 mr-1" />
              Vision complète
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Add Appointment Form */}
      {showForm && (
        <AppointmentForm
          userRole="secretary"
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="calendar">
            <Calendar className="w-4 h-4 mr-2" />
            Calendrier
          </TabsTrigger>
          <TabsTrigger value="list">
            <List className="w-4 h-4 mr-2" />
            Liste complète
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="w-4 h-4 mr-2" />
            Historique
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="mt-6">
          <WeekCalendar
            appointments={appointments}
            currentDate={currentDate}
            onDateChange={setCurrentDate}
          />
        </TabsContent>

        <TabsContent value="list" className="mt-6">
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">Rendez-vous à venir</h2>
              <AppointmentList
                appointments={upcomingAppointments}
                onDelete={(id) => deleteAppointment(id, 'secretary')}
                onStatusChange={handleStatusChange}
                userRole="secretary"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Badge className="bg-blue-500">Dirigeant</Badge>
                  RDV créés par le dirigeant
                </h3>
                <AppointmentList
                  appointments={directorAppointments.slice(0, 5)}
                  showDate={true}
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Badge className="bg-purple-500">Secrétaire</Badge>
                  RDV créés par vous
                </h3>
                <AppointmentList
                  appointments={secretaryAppointments.slice(0, 5)}
                  showDate={true}
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <HistoryPanel history={history} />
        </TabsContent>
      </Tabs>
    </div>
  );
}