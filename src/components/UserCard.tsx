import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { User, ActivityStatus } from '@/types';

interface UserCardProps {
  user: User;
  onClick: () => void;
}

const statusColors: Record<ActivityStatus, string> = {
  now: 'status-online',
  today: 'status-today',
  offline: 'status-offline',
};

const statusLabels: Record<ActivityStatus, string> = {
  now: 'Now',
  today: 'Today',
  offline: 'Offline',
};

// Convert km to miles and format
const formatDistance = (km: number): string => {
  const miles = km * 0.621371;
  if (miles < 0.1) return '< 0.1 mi away';
  return `${miles.toFixed(1)} mi away`;
};

export function UserCard({ user, onClick }: UserCardProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-card group"
    >
      {/* Photo */}
      <img
        src={user.photos[0] || '/placeholder.svg'}
        alt=""
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      
      {/* Boosted indicator */}
      {user.isBoosted && (
        <div className="absolute top-3 left-3 px-2 py-1 rounded-full bg-primary/90 text-primary-foreground text-xs font-medium">
          ⚡ Boosted
        </div>
      )}
      
      {/* Status indicator */}
      <div className="absolute top-3 right-3">
        <div
          className={`flex items-center gap-1.5 px-2 py-1 rounded-full glass ${
            user.activityStatus === 'now' ? 'animate-pulse-glow' : ''
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${statusColors[user.activityStatus]}`} />
          <span className="text-xs font-medium">{statusLabels[user.activityStatus]}</span>
        </div>
      </div>
      
      {/* Info */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="w-3.5 h-3.5" />
          <span className="text-sm">{formatDistance(user.distance)}</span>
        </div>
      </div>
    </motion.button>
  );
}
