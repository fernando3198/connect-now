import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, MessageCircle, Bell, ChevronLeft, ChevronRight } from 'lucide-react';
import { User, ActivityStatus } from '@/types';
import { useChat } from '@/contexts/ChatContext';
import { UserCard } from '@/components/UserCard';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

// Mock users data
const MOCK_USERS: User[] = [
  {
    id: '2',
    phoneNumber: '+1111111111',
    photos: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600&h=800&fit=crop',
    ],
    gender: 'female',
    interestedIn: 'men',
    distance: 2,
    activityStatus: 'now',
    lastActive: new Date(),
    isVerified: true,
    isPremium: false,
    blockedUsers: [],
  },
  {
    id: '3',
    phoneNumber: '+2222222222',
    photos: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&h=800&fit=crop',
    ],
    gender: 'male',
    interestedIn: 'women',
    distance: 5,
    activityStatus: 'now',
    lastActive: new Date(),
    isVerified: true,
    isPremium: true,
    blockedUsers: [],
  },
  {
    id: '4',
    phoneNumber: '+3333333333',
    photos: [
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1488716820095-cbe80883c496?w=600&h=800&fit=crop',
    ],
    gender: 'female',
    interestedIn: 'both',
    distance: 3,
    activityStatus: 'today',
    lastActive: new Date(Date.now() - 3 * 60 * 60 * 1000),
    isVerified: true,
    isPremium: false,
    blockedUsers: [],
  },
  {
    id: '5',
    phoneNumber: '+4444444444',
    photos: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&h=800&fit=crop',
    ],
    gender: 'male',
    interestedIn: 'men',
    distance: 8,
    activityStatus: 'today',
    lastActive: new Date(Date.now() - 12 * 60 * 60 * 1000),
    isVerified: true,
    isPremium: false,
    blockedUsers: [],
  },
  {
    id: '6',
    phoneNumber: '+5555555555',
    photos: [
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=600&h=800&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop',
    ],
    gender: 'female',
    interestedIn: 'men',
    distance: 1,
    activityStatus: 'now',
    lastActive: new Date(),
    isVerified: true,
    isPremium: true,
    blockedUsers: [],
  },
];

const statusLabels: Record<ActivityStatus, string> = {
  now: 'Now',
  today: 'Today',
  offline: 'Offline',
};

export default function ExplorePage() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const { sendChatRequest, getChatWithUser } = useChat();
  const navigate = useNavigate();

  const groupedUsers = useMemo(() => {
    const now: User[] = [];
    const today: User[] = [];
    
    MOCK_USERS.forEach(user => {
      if (user.activityStatus === 'now') now.push(user);
      else if (user.activityStatus === 'today') today.push(user);
    });
    
    return { now, today };
  }, []);

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setPhotoIndex(0);
  };

  const handleChatRequest = () => {
    if (selectedUser) {
      const existingChat = getChatWithUser(selectedUser.id);
      if (existingChat) {
        navigate('/chats');
      } else {
        sendChatRequest(selectedUser.id);
        toast.success('Chat request sent!');
      }
      setSelectedUser(null);
    }
  };

  const handleNotify = () => {
    toast.success('You\'ll be notified when they\'re online');
    setSelectedUser(null);
  };

  const nextPhoto = () => {
    if (selectedUser && photoIndex < selectedUser.photos.length - 1) {
      setPhotoIndex(prev => prev + 1);
    }
  };

  const prevPhoto = () => {
    if (photoIndex > 0) {
      setPhotoIndex(prev => prev - 1);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 glass px-6 py-4">
        <h1 className="text-2xl font-bold">
          NOW <span className="text-primary">X</span>
        </h1>
      </header>

      <div className="px-4 py-6 space-y-8">
        {/* Now section */}
        {groupedUsers.now.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full status-online animate-pulse-glow" />
              <h2 className="text-lg font-semibold">Now</h2>
              <span className="text-muted-foreground text-sm">({groupedUsers.now.length})</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {groupedUsers.now.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <UserCard user={user} onClick={() => handleUserClick(user)} />
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Today section */}
        {groupedUsers.today.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full status-today" />
              <h2 className="text-lg font-semibold">Today</h2>
              <span className="text-muted-foreground text-sm">({groupedUsers.today.length})</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {groupedUsers.today.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <UserCard user={user} onClick={() => handleUserClick(user)} />
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* User Profile Modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-md p-0 bg-card border-0 overflow-hidden">
          {selectedUser && (
            <div className="relative">
              {/* Photo carousel */}
              <div className="relative aspect-[3/4]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={photoIndex}
                    src={selectedUser.photos[photoIndex]}
                    alt=""
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
                
                {/* Photo indicators */}
                <div className="absolute top-4 left-0 right-0 flex justify-center gap-1.5 px-4">
                  {selectedUser.photos.map((_, i) => (
                    <div
                      key={i}
                      className={`h-0.5 flex-1 rounded-full transition-colors ${
                        i === photoIndex ? 'bg-white' : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>

                {/* Navigation arrows */}
                {selectedUser.photos.length > 1 && (
                  <>
                    <button
                      onClick={prevPhoto}
                      className="absolute left-0 top-0 bottom-0 w-1/3"
                    />
                    <button
                      onClick={nextPhoto}
                      className="absolute right-0 top-0 bottom-0 w-1/3"
                    />
                  </>
                )}

                {/* Close button */}
                <button
                  onClick={() => setSelectedUser(null)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-background/50 backdrop-blur flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Gradient overlay */}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card to-transparent" />
              </div>

              {/* User info */}
              <div className="p-6 -mt-8 relative">
                <div className="flex items-center gap-2 mb-4">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    selectedUser.activityStatus === 'now' 
                      ? 'status-online animate-pulse-glow' 
                      : 'status-today'
                  }`} />
                  <span className="text-sm font-medium">
                    {statusLabels[selectedUser.activityStatus]}
                  </span>
                  <span className="text-muted-foreground">•</span>
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {selectedUser.distance} km away
                  </span>
                </div>

                {/* Action buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleChatRequest}
                    className="flex-1 h-12 gradient-coral border-0 text-primary-foreground font-semibold"
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Request Chat
                  </Button>
                  
                  {selectedUser.activityStatus !== 'now' && (
                    <Button
                      onClick={handleNotify}
                      variant="outline"
                      className="h-12 px-4 border-primary/30 text-primary hover:bg-primary/10"
                    >
                      <Bell className="w-5 h-5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <BottomNav />
    </div>
  );
}
