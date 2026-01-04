import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Clock, MoreVertical, Flag, UserX, AlertTriangle } from 'lucide-react';
import { useChat } from '@/contexts/ChatContext';
import { Chat } from '@/types';
import { BottomNav } from '@/components/BottomNav';
import { ChatBubble } from '@/components/ChatBubble';
import { QuickReplyButton } from '@/components/QuickReplyButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

const QUICK_REPLIES = ['Today?', 'Now?', 'Where?', 'Later?'];

export default function ChatsPage() {
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [message, setMessage] = useState('');
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reportReason, setReportReason] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { chats, chatRequests, sendMessage, endChat, acceptChatRequest, declineChatRequest } = useChat();
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages]);

  const handleSend = () => {
    if (message.trim() && selectedChat) {
      sendMessage(selectedChat.id, message.trim());
      setMessage('');
    }
  };

  const handleQuickReply = (text: string) => {
    if (selectedChat) {
      sendMessage(selectedChat.id, text, true);
    }
  };

  const handleEndChat = () => {
    if (selectedChat) {
      endChat(selectedChat.id);
      setSelectedChat(null);
      setShowEndDialog(false);
      toast.success('Chat ended');
    }
  };

  const handleReport = () => {
    if (reportReason) {
      toast.success('Report submitted');
      setShowReportDialog(false);
      setReportReason('');
    }
  };

  const handleBlock = () => {
    toast.success('User blocked');
    if (selectedChat) {
      endChat(selectedChat.id);
      setSelectedChat(null);
    }
  };

  const getTimeRemaining = (chat: Chat) => {
    const now = new Date();
    const expires = new Date(chat.expiresAt);
    const diff = expires.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const pendingRequests = chatRequests.filter(r => r.status === 'pending');
  const activeChats = chats.filter(c => new Date(c.expiresAt) > new Date());

  if (selectedChat) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        {/* Chat Header */}
        <header className="glass px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSelectedChat(null)} className="p-1">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <p className="font-semibold">Chat</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>Expires in {getTimeRemaining(selectedChat)}</span>
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2">
                <MoreVertical className="w-5 h-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem 
                onClick={() => setShowReportDialog(true)}
                className="text-destructive"
              >
                <Flag className="w-4 h-4 mr-2" />
                Report user
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleBlock}
                className="text-destructive"
              >
                <UserX className="w-4 h-4 mr-2" />
                Block user
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setShowEndDialog(true)}
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                End chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-3 hide-scrollbar">
          {selectedChat.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <p className="text-muted-foreground mb-4">
                Start the conversation!
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {QUICK_REPLIES.map(text => (
                  <QuickReplyButton 
                    key={text} 
                    text={text} 
                    onClick={() => handleQuickReply(text)} 
                  />
                ))}
              </div>
            </div>
          ) : (
            selectedChat.messages.map(msg => (
              <ChatBubble 
                key={msg.id} 
                message={msg} 
                isOwn={msg.senderId === '1'} 
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies */}
        {selectedChat.messages.length > 0 && (
          <div className="px-4 pb-2 flex gap-2 overflow-x-auto hide-scrollbar">
            {QUICK_REPLIES.map(text => (
              <QuickReplyButton 
                key={text} 
                text={text} 
                onClick={() => handleQuickReply(text)} 
              />
            ))}
          </div>
        )}

        {/* Input */}
        <div className="glass p-4 safe-bottom">
          <div className="flex gap-3">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a message..."
              className="flex-1 h-12 bg-secondary border-0"
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim()}
              className="h-12 w-12 gradient-coral border-0 p-0"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* End Chat Dialog */}
        <Dialog open={showEndDialog} onOpenChange={setShowEndDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>End chat?</DialogTitle>
              <DialogDescription>
                This will permanently end the conversation. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 mt-4">
              <Button
                variant="outline"
                onClick={() => setShowEndDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleEndChat}
                className="flex-1 bg-destructive hover:bg-destructive/90"
              >
                End chat
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Report Dialog */}
        <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Report user</DialogTitle>
              <DialogDescription>
                Please select a reason for reporting this user.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 mt-4">
              {['Inappropriate content', 'Harassment', 'Spam', 'Fake profile', 'Other'].map(reason => (
                <button
                  key={reason}
                  onClick={() => setReportReason(reason)}
                  className={`w-full p-3 rounded-lg text-left transition-colors ${
                    reportReason === reason
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <Button
              onClick={handleReport}
              disabled={!reportReason}
              className="w-full mt-4 gradient-coral border-0"
            >
              Submit report
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="glass px-6 py-4">
        <h1 className="text-2xl font-bold">Messages</h1>
      </header>

      <div className="px-4 py-6 space-y-6">
        {/* Pending Requests */}
        {pendingRequests.length > 0 && (
          <section>
            <h2 className="text-sm font-medium text-muted-foreground mb-3">
              Chat Requests ({pendingRequests.length})
            </h2>
            <div className="space-y-3">
              {pendingRequests.map(request => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-secondary rounded-xl p-4"
                >
                  <p className="text-sm mb-3">Someone wants to chat with you</p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => acceptChatRequest(request.id)}
                      className="flex-1 h-10 gradient-coral border-0 text-sm"
                    >
                      Accept
                    </Button>
                    <Button
                      onClick={() => declineChatRequest(request.id)}
                      variant="outline"
                      className="flex-1 h-10 text-sm"
                    >
                      Decline
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Active Chats */}
        {activeChats.length > 0 ? (
          <section>
            <h2 className="text-sm font-medium text-muted-foreground mb-3">
              Active Chats ({activeChats.length})
            </h2>
            <div className="space-y-3">
              {activeChats.map(chat => (
                <motion.button
                  key={chat.id}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedChat(chat)}
                  className="w-full bg-secondary rounded-xl p-4 text-left"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                        <span className="text-xl">💬</span>
                      </div>
                      <div>
                        <p className="font-medium">Chat</p>
                        <p className="text-sm text-muted-foreground">
                          {chat.messages.length > 0
                            ? chat.messages[chat.messages.length - 1].content
                            : 'No messages yet'}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {getTimeRemaining(chat)}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        ) : pendingRequests.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <span className="text-3xl">💬</span>
            </div>
            <p className="text-muted-foreground">No chats yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Explore and connect with people nearby
            </p>
            <Button
              onClick={() => navigate('/explore')}
              className="mt-6 gradient-coral border-0"
            >
              Start exploring
            </Button>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
