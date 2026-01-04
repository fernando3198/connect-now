export type Gender = 'male' | 'female' | 'non-binary';
export type Interest = 'men' | 'women' | 'both';
export type ActivityStatus = 'now' | 'today' | 'offline';

export type ReportReason = 
  | 'fake_profile' 
  | 'harassment' 
  | 'underage_suspicion';

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  fake_profile: 'Fake profile',
  harassment: 'Harassment / abusive behavior',
  underage_suspicion: 'Underage suspicion',
};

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
  dailyChatRequests: number;
  lastChatRequestReset: Date;
  isBoosted?: boolean;
  boostExpiresAt?: Date;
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
  lastMessageAt: Date;
  messages: Message[];
  isExpired?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  createdAt: Date;
  isQuickReply: boolean;
  isSystem?: boolean;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reason: ReportReason;
  description?: string;
  createdAt: Date;
}
