export interface Facility {
  id: number;
  name: string;
  city: string;
  address: string;
  description?: string;
  imageUrl?: string;
  _count?: {
    courts?: number;
    playerProfiles?: number;
  };
}

export interface PlayerProfile {
  id: number;
  userId: number;
  facilityId: number;
  rating: number;
  availableDays: number[] | string;
  preferredTimes: string[] | string;
  notifyOnRelease: boolean;
  notifyAll: boolean;
  facility?: Facility;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'ADMIN' | 'PLAYER';
  avatarUrl?: string;
  playerProfiles?: PlayerProfile[];
}

export interface Court {
  id: number;
  facilityId: number;
  name: string;
  surface: string;
  isIndoor: boolean;
  facility?: Facility;
}

export interface TimeSlot {
  id: number;
  courtId: number;
  date: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'pending_confirmation' | 'released';
  bookings?: Array<{
    id: number;
    playerId: number;
    status: string;
    player?: Pick<User, 'id' | 'name'>;
  }>;
  court?: Court;
}

export interface Booking {
  id: number;
  playerId: number;
  slotId: number;
  status: string;
  createdAt: string;
  confirmedAt?: string;
  slot?: TimeSlot & { court?: Court };
}

export interface Notification {
  id: number;
  userId: number;
  type: string;
  message: string;
  read: boolean;
  createdAt: string;
  bookingId?: number;
  booking?: Booking;
}

export interface SparringRequest {
  id: number;
  fromPlayerId: number;
  facilityId: number;
  date: string;
  startTime: string;
  endTime: string;
  level?: string;
  status: string;
  message?: string;
  fromPlayer?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  facility?: Facility;
}

export interface ChatMessage {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  createdAt: string;
  readAt?: string | null;
  deletedAt?: string | null;
  sender?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
}

export interface ChatConversation {
  id: number;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
  otherUser: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  lastMessage: ChatMessage | null;
  unreadCount: number;
  isPinned: boolean;
  sortOrder: number;
}
