import { useState, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import AuthPromptModal from '@/components/AuthPromptModal';

export const useAuthPrompt = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [action, setAction] = useState('do that');

  const promptAuth = useCallback((actionText: string = 'do that') => {
    if (!user) {
      setAction(actionText);
      setIsOpen(true);
      return true; // Returns true if prompt was shown (user not authenticated)
    }
    return false; // Returns false if user is authenticated
  }, [user]);

  const requireAuth = useCallback(<T extends (...args: any[]) => any>(
    callback: T,
    actionText: string = 'do that'
  ) => {
    return ((...args: Parameters<T>) => {
      if (!user) {
        setAction(actionText);
        setIsOpen(true);
        return;
      }
      return callback(...args);
    }) as T;
  }, [user]);

  const AuthModal = useCallback(() => (
    <AuthPromptModal
      open={isOpen}
      onClose={() => setIsOpen(false)}
      action={action}
    />
  ), [isOpen, action]);

  return {
    promptAuth,
    requireAuth,
    AuthModal,
    isAuthenticated: !!user,
  };
};
