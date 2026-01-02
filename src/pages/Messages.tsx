import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useIsMobile } from '@/hooks/use-mobile';
import ResponsiveLayout from '@/components/layout/ResponsiveLayout';
import SEOHead from '@/components/SEOHead';
import ConversationList from '@/components/ConversationList';
import MessageThread from '@/components/MessageThread';
import NewConversationModal from '@/components/NewConversationModal';
import { useMessages } from '@/hooks/useMessages';
import { Mail, Loader2, PenSquare, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Messages = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { conversations, messages, loading, sendMessage, setActiveConversation, startConversation } = useMessages();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [newMessageModalOpen, setNewMessageModalOpen] = useState(false);

  // Show sign-in prompt for visitors
  if (!authLoading && !user) {
    return (
      <>
        <SEOHead 
          title="Messages - Holly"
          description="Private conversations on Holly."
          noindex
        />
        <ResponsiveLayout title="Messages">
          <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
            <Mail className="w-12 h-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold mb-2">Your conversations</h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xs mb-4">
              Sign in to start private conversations with others.
            </p>
            <Button onClick={() => navigate('/auth')} className="rounded-full">
              Sign in
            </Button>
          </div>
        </ResponsiveLayout>
      </>
    );
  }

  // Sync local selection with hook's active conversation
  const handleSelectConversation = (id: string | null) => {
    setSelectedConversationId(id);
    if (id) {
      setActiveConversation(id);
    }
  };

  const handleStartConversation = async (userId: string) => {
    const result = await startConversation(userId);
    if (result && typeof result === 'object' && 'conversation' in result && result.conversation?.id) {
      handleSelectConversation(result.conversation.id);
    } else if (typeof result === 'string') {
      handleSelectConversation(result);
    }
  };

  if (authLoading || loading) {
    return (
      <ResponsiveLayout title="Messages">
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </ResponsiveLayout>
    );
  }

  const selectedConvo = conversations.find(c => c.id === selectedConversationId);

  const handleSendMessage = async (content: string) => {
    if (selectedConversationId) {
      await sendMessage(selectedConversationId, content);
    }
  };

  const NewMessageButton = (
    <Button
      variant="ghost"
      size="icon"
      className="w-10 h-10 rounded-full"
      onClick={() => setNewMessageModalOpen(true)}
    >
      <PenSquare className="w-5 h-5" />
    </Button>
  );

  // Mobile: Show either list or thread
  if (isMobile) {
    if (selectedConversationId && selectedConvo) {
      return (
        <div className="min-h-screen bg-background flex flex-col">
          {/* Thread Header */}
          <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
            <div className="flex items-center gap-3 h-14 px-4">
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 rounded-full"
                onClick={() => handleSelectConversation(null)}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">
                  {selectedConvo.other_user?.display_name || selectedConvo.other_user?.username}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  @{selectedConvo.other_user?.username}
                </p>
              </div>
            </div>
          </header>

          <div className="flex-1">
            <MessageThread 
              conversation={selectedConvo}
              messages={messages}
              onSend={handleSendMessage}
              onBack={() => handleSelectConversation(null)}
            />
          </div>
        </div>
      );
    }

    return (
      <>
        <ResponsiveLayout title="Messages" headerRightAction={NewMessageButton}>
          {conversations.length === 0 ? (
            <div className="p-6 flex flex-col items-center justify-center min-h-[50vh] text-center">
              <Mail className="w-12 h-12 text-muted-foreground mb-4" />
              <h2 className="text-xl font-bold mb-2">Welcome to your inbox!</h2>
              <p className="text-muted-foreground text-sm">
                Drop a line, share posts and more with private conversations.
              </p>
              <Button 
                className="mt-4 rounded-full"
                onClick={() => setNewMessageModalOpen(true)}
              >
                Write a message
              </Button>
            </div>
          ) : (
            <ConversationList 
              conversations={conversations}
              activeId={selectedConversationId}
              onSelect={handleSelectConversation}
            />
          )}
        </ResponsiveLayout>
        <NewConversationModal 
          open={newMessageModalOpen}
          onOpenChange={setNewMessageModalOpen}
          onSelectUser={handleStartConversation}
        />
      </>
    );
  }

  // Desktop: Split view
  return (
    <>
      <ResponsiveLayout showRightSidebar={false}>
        <div className="flex h-screen">
          {/* Conversations List */}
          <div className="w-full md:w-80 lg:w-96 border-r border-border flex flex-col">
            <div className="sticky top-0 bg-background/80 backdrop-blur-md z-10 p-4 border-b border-border flex items-center justify-between">
              <h1 className="text-xl font-bold">Messages</h1>
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-full"
                onClick={() => setNewMessageModalOpen(true)}
              >
                <PenSquare className="w-5 h-5" />
              </Button>
            </div>
            
            {conversations.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <Mail className="w-12 h-12 text-muted-foreground mb-4" />
                <h2 className="text-xl font-bold mb-2">Welcome to your inbox!</h2>
                <p className="text-muted-foreground">
                  Drop a line, share posts and more with private conversations.
                </p>
                <Button 
                  className="mt-4 rounded-full"
                  onClick={() => setNewMessageModalOpen(true)}
                >
                  Write a message
                </Button>
              </div>
            ) : (
              <ConversationList 
                conversations={conversations}
                activeId={selectedConversationId}
                onSelect={handleSelectConversation}
              />
            )}
          </div>

          {/* Message Thread */}
          <div className="hidden md:flex flex-1 flex-col">
            {selectedConversationId && selectedConvo ? (
              <MessageThread 
                conversation={selectedConvo}
                messages={messages}
                onSend={handleSendMessage}
                onBack={() => handleSelectConversation(null)}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <h2 className="text-2xl font-bold mb-2">Select a message</h2>
                <p className="text-muted-foreground">
                  Choose from your existing conversations or start a new one.
                </p>
              </div>
            )}
          </div>
        </div>
      </ResponsiveLayout>
      <NewConversationModal 
        open={newMessageModalOpen}
        onOpenChange={setNewMessageModalOpen}
        onSelectUser={handleStartConversation}
      />
    </>
  );
};

export default Messages;
