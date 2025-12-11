import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface VerificationRequest {
  id: string;
  user_id: string;
  reason: string;
  supporting_links?: string[];
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
}

export const useVerification = () => {
  const [request, setRequest] = useState<VerificationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchRequest = async () => {
    if (!user) {
      setRequest(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('verification_requests')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setRequest(data as VerificationRequest | null);
    } catch (error) {
      console.error('Error fetching verification request:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequest();
  }, [user]);

  const submitRequest = async (reason: string, supportingLinks?: string[]): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to request verification",
        variant: "destructive",
      });
      return false;
    }

    if (request) {
      toast({
        title: "Request exists",
        description: "You already have a pending verification request",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('verification_requests')
        .insert({
          user_id: user.id,
          reason,
          supporting_links: supportingLinks,
        });

      if (error) throw error;

      toast({
        title: "Request submitted!",
        description: "We'll review your verification request soon",
      });

      fetchRequest();
      return true;
    } catch (error: any) {
      if (error.code === '23505') {
        toast({
          title: "Request exists",
          description: "You already have a verification request",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to submit request",
          variant: "destructive",
        });
      }
      return false;
    }
  };

  const checkVerified = async (userId: string): Promise<boolean> => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('is_verified')
        .eq('user_id', userId)
        .maybeSingle();

      return data?.is_verified || false;
    } catch {
      return false;
    }
  };

  return {
    request,
    loading,
    submitRequest,
    checkVerified,
    refetch: fetchRequest,
  };
};
