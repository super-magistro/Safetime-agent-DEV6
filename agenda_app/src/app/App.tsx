import { useState } from 'react';
import { DirectorView } from './components/DirectorView';
import { SecretaryView } from './components/SecretaryView';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Briefcase, User } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<'director' | 'secretary'>('director');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* App Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Gestion de Rendez-vous
          </h1>
          <p className="text-gray-600">
            Système de gestion partagée entre dirigeant et secrétaire
          </p>
        </div>

        {/* Role Switcher */}
        <Tabs value={currentRole} onValueChange={(value) => setCurrentRole(value as 'director' | 'secretary')} className="mb-6">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 h-14">
            <TabsTrigger value="director" className="text-base">
              <Briefcase className="w-5 h-5 mr-2" />
              Dirigeant
            </TabsTrigger>
            <TabsTrigger value="secretary" className="text-base">
              <User className="w-5 h-5 mr-2" />
              Secrétaire
            </TabsTrigger>
          </TabsList>

          <TabsContent value="director" className="mt-8">
            <DirectorView />
          </TabsContent>

          <TabsContent value="secretary" className="mt-8">
            <SecretaryView />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
