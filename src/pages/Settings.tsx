import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import EnhancedSidebar from '@/components/EnhancedSidebar';
import { Settings as SettingsIcon, User, Bell, Lock, Palette } from 'lucide-react';

const Settings = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  const settingsSections = [
    { icon: User, label: 'Account', description: 'Manage your account settings' },
    { icon: Bell, label: 'Notifications', description: 'Configure notification preferences' },
    { icon: Lock, label: 'Privacy & Security', description: 'Control your privacy settings' },
    { icon: Palette, label: 'Display', description: 'Customize your display preferences' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto flex">
        <EnhancedSidebar />
        
        <main className="flex-1 border-x border-border min-h-screen max-w-2xl">
          <div className="sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border">
            <h1 className="text-xl font-bold">Settings</h1>
          </div>
          
          <div className="divide-y divide-border">
            {settingsSections.map((section) => (
              <button
                key={section.label}
                className="w-full p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors text-left"
              >
                <section.icon className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">{section.label}</p>
                  <p className="text-sm text-muted-foreground">{section.description}</p>
                </div>
              </button>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Settings;
