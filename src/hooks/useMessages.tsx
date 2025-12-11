import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export interface Conversation {
  id: string;
  participant_1: string;
  participant_2: string;
  created_at: string;
  updated_at: string;
  other_user: {
    user_id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
  last_message?: {
    content: string;
    created_at: string;
    sender_id: string;
  };
  unread_count: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

export const useMessages = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchConversations = async () => {
    if (!user) {
      setConversations([]);
      setLoading(false);
      return;
    }

    try {
      const { data: convos, error } = await supabase
        .from('conversations')
        .select('*')
        .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
        .order('updated_at', { ascending: false });

      if (error) throw error;

      if (!convos || convos.length === 0) {
        setConversations([]);
        setLoading(false);
        return;
      }

      // Get other user IDs
      const otherUserIds = convos.map(c => 
        c.participant_1 === user.id ? c.participant_2 : c.participant_1
      );

      // Fetch profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url')
        .in('user_id', otherUserIds);

      const profilesMap = (profiles || []).reduce((acc, p) => {
        acc[p.user_id] = p;
        return acc;
      }, {} as Record<string, any>);

      // Fetch last messages
      const convoIds = convos.map(c => c.id);
      const { data: lastMessages } = await supabase
        .from('direct_messages')
        .select('conversation_id, content, created_at, sender_id')
        .in('conversation_id', convoIds)
        .order('created_at', { ascending: false });

      const lastMessageMap: Record<string, any> = {};
      (lastMessages || []).forEach(m => {
        if (!lastMessageMap[m.conversation_id]) {
          lastMessageMap[m.conversation_id] = m;
        }
      });

      // Count unread messages
      const { data: unreadMessages } = await supabase
        .from('direct_messages')
        .select('conversation_id')
        .in('conversation_id', convoIds)
        .neq('sender_id', user.id)
        .eq('read', false);

      const unreadMap: Record<string, number> = {};
      (unreadMessages || []).forEach(m => {
        unreadMap[m.conversation_id] = (unreadMap[m.conversation_id] || 0) + 1;
      });

      const enrichedConvos: Conversation[] = convos.map(c => {
        const otherUserId = c.participant_1 === user.id ? c.participant_2 : c.participant_1;
        return {
          ...c,
          other_user: profilesMap[otherUserId] || { user_id: otherUserId, username: 'Unknown', display_name: null, avatar_url: null },
          last_message: lastMessageMap[c.id],
          unread_count: unreadMap[c.id] || 0
        };
      });

      setConversations(enrichedConvos);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (conversationId: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('direct_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMessages(data || []);

      // Mark messages as read
      await supabase
        .from('direct_messages')
        .update({ read: true })
        .eq('conversation_id', conversationId)
        .neq('sender_id', user.id)
        .eq('read', false);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async (conversationId: string, content: string) => {
    if (!user || !content.trim()) return { error: 'Invalid input' };

    try {
      const { data, error } = await supabase
        .from('direct_messages')
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content: content.trim()
        })
        .select()
        .single();

      if (error) throw error;

      // Update conversation timestamp
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', conversationId);

      setMessages(prev => [...prev, data]);
      return { error: null, message: data };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to send message',
        variant: 'destructive'
      });
      return { error };
    }
  };

  const startConversation = async (otherUserId: string) => {
    if (!user) return { error: 'Not authenticated', conversation: null };

    try {
      // Check if conversation exists
      const { data: existing } = await supabase
        .from('conversations')
        .select('*')
        .or(`and(participant_1.eq.${user.id},participant_2.eq.${otherUserId}),and(participant_1.eq.${otherUserId},participant_2.eq.${user.id})`)
        .maybeSingle();

      if (existing) {
        setActiveConversation(existing.id);
        return { error: null, conversation: existing };
      }

      // Create new conversation
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          participant_1: user.id,
          participant_2: otherUserId
        })
        .select()
        .single();

      if (error) throw error;

      setActiveConversation(data.id);
      fetchConversations();
      return { error: null, conversation: data };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to start conversation',
        variant: 'destructive'
      });
      return { error, conversation: null };
    }
  };

  useEffect(() => {
    fetchConversations();

    if (!user) return;

    // Subscribe to new messages
    const channel = supabase
      .channel('direct_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages'
        },
        (payload) => {
          const newMessage = payload.new as Message;
          if (newMessage.conversation_id === activeConversation) {
            setMessages(prev => [...prev, newMessage]);
          }
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, activeConversation]);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation);
    }
  }, [activeConversation]);

  return {
    conversations,
    messages,
    activeConversation,
    setActiveConversation,
    loading,
    sendMessage,
    startConversation,
    refetch: fetchConversations
  };
};
