import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, MessageCircle, Bell, Flag, UserX, Zap } from 'lucide-react';
import { User, ActivityStatus } from '@/types';
import { useChat } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import { UserCard } from '@/components/UserCard';
import { BottomNav } from '@/components/BottomNav';
import { ReportDialog } from '@/components/ReportDialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
    distance: 0.97,
    activityStatus: 'now',
    lastActive: new Date(),
    isVerified: true,
    isPremium: false,
    blockedUsers: [],
    dailyChatRequests: 0,
    lastChatRequestReset: new Date(),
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
    distance: 1.93,
    activityStatus: 'now',
    lastActive: new Date(),
    isVerified: true,
    isPremium: true,
    blockedUsers: [],
    dailyChatRequests: 0,
    lastChatRequestReset: new Date(),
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
    distance: 0.48,
    activityStatus: 'today',
    lastActive: new Date(Date.now() - 3 * 60 * 60 * 1000),
    isVerified: true,
    isPremium: false,
    blockedUsers: [],
    dailyChatRequests: 0,
    lastChatRequestReset: new Date(),
  },
  {
    id: '5',
    phoneNumber: '+4444444444',
    photos: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&h=800&fit=crop',
    ],
    gender: 'male',
    interestedIn: 'men',
    distance: 3.22,
    activityStatus: 'today',
    lastActive: new Date(Date.now() - 12 * 60 * 60 * 1000),
    isVerified: true,
    isPremium: false,
    blockedUsers: [],
    dailyChatRequests: 0,
    lastChatRequestReset: new Date(),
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
    distance: 0.16,
    activityStatus: 'now',
    lastActive: new Date(),
    isVerified: true,
    isPremium: true,
    blockedUsers: [],
    dailyChatRequests: 0,
    lastChatRequestReset: new Date(),
  },
];

const statusLabels: Record<ActivityStatus, string> = {
  now: 'Now',
  today: 'Today',
  offline: 'Offline',
};

// Convert km to miles
const formatDistance = (km: number): string => {
  const miles = km * 0.621371;
  if (miles < 0.1) return '< 0.1 mi away';
  return `${miles.toFixed(1)} mi away`;
};

export default function ExplorePage() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [showBoostDialog, setShowBoostDialog] = useState(false);
  
  const { sendChatRequest, getChatWithUser } = useChat();
  const { user, blockUser, canSendChatRequest, incrementChatRequests, getRemainingChatRequests, activateBoost, isUserBoosted } = useAuth();
  const navigate = useNavigate();

  const groupedUsers = useMemo(() => {
    const now: User[] = [];
    const today: User[] = [];
    
    // Filter out blocked users and sort boosted users first
    const filteredUsers = MOCK_USERS.filter(u => 
      !user?.blockedUsers.includes(u.id)
    ).sort((a, b) => {
      if (a.isBoosted && !b.isBoosted) return -1;
      if (!a.isBoosted && b.isBoosted) return 1;
      return a.distance - b.distance;
    });
    
    filteredUsers.forEach(u => {
      if (u.activityStatus === 'now') now.push(u);
      else if (u.activityStatus === 'today') today.push(u);
    });
    
    return { now, today };
  }, [user?.blockedUsers]);

  const handleUserClick = (clickedUser: User) => {
    setSelectedUser(clickedUser);
    setPhotoIndex(0);
  };

  const handleChatRequest = () => {
    if (selectedUser) {
      const existingChat = getChatWithUser(selectedUser.id);
      if (existingChat) {
        navigate('/chats');
      } else {
        if (!canSendChatRequest()) {
          toast.error('You\'ve reached your daily limit. Upgrade to Premium for unlimited requests!');
          return;
        }
        sendChatRequest(selectedUser.id);
        incrementChatRequests();
        toast.success('Chat request sent!');
      }
      setSelectedUser(null);
    }
  };

  const handleNotify = () => {
    toast.success('You\'ll be notified when they\'re online');
    setSelectedUser(null);
  };

  const handleBlock = () => {
    if (selectedUser) {
      blockUser(selectedUser.id);
      toast.success('User blocked');
      setSelectedUser(null);
      setShowBlockDialog(false);
    }
  };

  const handleBoost = () => {
    // Placeholder for payment
    toast.info('Payment integration coming soon! Boost costs $3.99 for 30 minutes.');
    activateBoost();
    toast.success('Boost activated! You\'ll appear at the top for 30 minutes.');
    setShowBoostDialog(false);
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

  const remainingRequests = getRemainingChatRequests();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 glass px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            NOW <span className="text-primary">X</span>
          </h1>
          <div className="flex items-center gap-3">
            {/* Boost button */}
            <Button
              onClick={() => setShowBoostDialog(true)}
              variant="outline"
              size="sm"
              className={`border-primary/30 text-primary hover:bg-primary/10 ${isUserBoosted() ? 'bg-primary/20' : ''}`}
            >
              <Zap className="w-4 h-4 mr-1" />
              {isUserBoosted() ? 'Boosted' : 'Boost'}
            </Button>
            {/* Chat requests remaining for free users */}
            {!user?.isPremium && (
              <span className="text-xs text-muted-foreground">
                {remainingRequests} requests left
              </span>
            )}
          </div>
        </div>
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
              {groupedUsers.now.map((u, index) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <UserCard user={u} onClick={() => handleUserClick(u)} />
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
              {groupedUsers.today.map((u, index) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <UserCard user={u} onClick={() => handleUserClick(u)} />
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* User Profile Modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-md p-0 bg-card border-0 overflow-hidden" aria-describedby={undefined}>
          <VisuallyHidden.Root>
            <DialogTitle>User Profile</DialogTitle>
          </VisuallyHidden.Root>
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
                    {formatDistance(selectedUser.distance)}
                  </span>
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 mb-3">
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

                {/* Safety buttons */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => setShowReportDialog(true)}
                    variant="ghost"
                    size="sm"
                    className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Flag className="w-4 h-4 mr-1" />
                    Report
                  </Button>
                  <Button
                    onClick={() => setShowBlockDialog(true)}
                    variant="ghost"
                    size="sm"
                    className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <UserX className="w-4 h-4 mr-1" />
                    Block
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Report Dialog */}
      {selectedUser && (
        <ReportDialog
          open={showReportDialog}
          onOpenChange={setShowReportDialog}
          userId={selectedUser.id}
          onReported={() => setSelectedUser(null)}
        />
      )}

      {/* Block Confirmation Dialog */}
      <AlertDialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block this user?</AlertDialogTitle>
            <AlertDialogDescription>
              They won't be able to see your profile or contact you. You can unblock them later in Settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBlock} className="bg-destructive hover:bg-destructive/90">
              Block
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Boost Dialog */}
      <Dialog open={showBoostDialog} onOpenChange={setShowBoostDialog}>
        <DialogContent className="max-w-sm" aria-describedby={undefined}>
          <VisuallyHidden.Root>
            <DialogTitle>Boost Your Profile</DialogTitle>
          </VisuallyHidden.Root>
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full gradient-coral flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-primary-foreground" />
            </div>
            <h2 className="text-xl font-bold mb-2">Boost Your Profile</h2>
            <p className="text-muted-foreground mb-6">
              Appear at the top of Explore for nearby users for 30 minutes.
            </p>
            <div className="text-3xl font-bold mb-6">
              $3.99
            </div>
            <Button
              onClick={handleBoost}
              className="w-full h-12 gradient-coral border-0 text-primary-foreground font-semibold"
            >
              Boost Now
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <BottomNav />
    </div>
  );
}
