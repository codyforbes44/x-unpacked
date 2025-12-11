import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import { User, Bell, Lock, LogOut, Loader2, ChevronRight, Moon, Sun, Settings as SettingsIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useTheme } from 'next-themes';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Settings = () => {
  const { user, loading, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [signOutDialogOpen, setSignOutDialogOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    navigate('/');
  };

  if (loading) {
    return (
      <ResponsiveLayout title="Settings">
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </ResponsiveLayout>
    );
  }

  // Show limited settings for visitors (just theme toggle)
  if (!user) {
    return (
      <ResponsiveLayout title="Settings" showRightSidebar={false}>
        {/* Desktop Header */}
        <div className="hidden md:block sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border">
          <h1 className="text-xl font-bold">Settings</h1>
        </div>
        
        <div className="divide-y divide-border">
          {/* Display Section */}
          <div className="p-4">
            <h2 className="text-sm font-semibold text-muted-foreground mb-3 sm:mb-4">Display</h2>
            
            <div className="flex items-center justify-between p-3 min-h-[60px]">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? (
                  <Moon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                ) : (
                  <Sun className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                )}
                <div>
                  <p className="font-medium">Dark mode</p>
                  <p className="text-sm text-muted-foreground">Toggle dark mode theme</p>
                </div>
              </div>
              <Switch 
                checked={theme === 'dark'}
                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                className="flex-shrink-0"
              />
            </div>
          </div>

          {/* Sign In Prompt */}
          <div className="p-4">
            <div className="p-6 flex flex-col items-center justify-center text-center">
              <SettingsIcon className="w-12 h-12 text-muted-foreground mb-4" />
              <h2 className="text-xl font-bold mb-2">Manage your account</h2>
              <p className="text-muted-foreground text-sm mb-4">
                Sign in to access account settings, notifications, and more.
              </p>
              <Button onClick={() => navigate('/auth')} className="rounded-full">
                Sign in
              </Button>
            </div>
          </div>
        </div>
      </ResponsiveLayout>
    );
  }

  return (
    <ResponsiveLayout title="Settings" showRightSidebar={false}>
      {/* Desktop Header */}
      <div className="hidden md:block sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border">
        <h1 className="text-xl font-bold">Settings</h1>
      </div>
      
      <div className="divide-y divide-border">
        {/* Account Section */}
        <div className="p-4">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 sm:mb-4">Account</h2>
          
          <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 active:bg-muted transition-colors min-h-[60px]">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              <div className="text-left min-w-0">
                <p className="font-medium">Account information</p>
                <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          </button>

          <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 active:bg-muted transition-colors min-h-[60px]">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              <div className="text-left">
                <p className="font-medium">Change password</p>
                <p className="text-sm text-muted-foreground">Update your password</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          </button>
        </div>

        {/* Notifications Section */}
        <div className="p-4">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 sm:mb-4">Notifications</h2>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 min-h-[60px]">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="font-medium">Push notifications</p>
                  <p className="text-sm text-muted-foreground">Receive push notifications</p>
                </div>
              </div>
              <Switch defaultChecked className="flex-shrink-0" />
            </div>

            <div className="flex items-center justify-between p-3 min-h-[60px]">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="font-medium">Email notifications</p>
                  <p className="text-sm text-muted-foreground">Receive email updates</p>
                </div>
              </div>
              <Switch className="flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Display Section */}
        <div className="p-4">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 sm:mb-4">Display</h2>
          
          <div className="flex items-center justify-between p-3 min-h-[60px]">
            <div className="flex items-center gap-3">
              {theme === 'dark' ? (
                <Moon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              ) : (
                <Sun className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              )}
              <div>
                <p className="font-medium">Dark mode</p>
                <p className="text-sm text-muted-foreground">Toggle dark mode theme</p>
              </div>
            </div>
            <Switch 
              checked={theme === 'dark'}
              onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
              className="flex-shrink-0"
            />
          </div>
        </div>

        {/* Sign Out Section */}
        <div className="p-4">
          <Button 
            variant="destructive" 
            className="w-full h-12 text-base"
            onClick={() => setSignOutDialogOpen(true)}
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign out
          </Button>
        </div>
      </div>

      <AlertDialog open={signOutDialogOpen} onOpenChange={setSignOutDialogOpen}>
        <AlertDialogContent className="max-w-[90vw] sm:max-w-md rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to sign out of your account?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSignOut} disabled={signingOut} className="w-full sm:w-auto">
              {signingOut ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ResponsiveLayout>
  );
};

export default Settings;
