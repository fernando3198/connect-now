export type Gender = 'male' | 'female' | 'non-binary';
export type Interest = 'men' | 'women' | 'both';
export type ActivityStatus = 'now' | 'today' | 'offline';

export interface User {
  id: string;
  phoneNumber: string;
  photos: string[];
  gender: Gender;
  interestedIn: Interest;
  distance: number;
  activityStatus: ActivityStatus;
  lastActive: Date;
  isVerified: boolean;
  isPremium: boolean;
  blockedUsers: string[];
}

export interface ChatRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
}

export interface Chat {
  id: string;
  participants: string[];
  createdAt: Date;
  expiresAt: Date;
  messages: Message[];
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  createdAt: Date;
  isQuickReply: boolean;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reason: string;
  description?: string;
  createdAt: Date;
}
