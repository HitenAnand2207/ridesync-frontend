export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  city: string | null;
  telegramConnected: boolean;
}

/** Phone and email are present only when you share the cab. */
export interface Person {
  name: string;
  phone?: string | null;
  email?: string;
}

export type GroupStatus = 'DRAFT' | 'OPEN' | 'FULL' | 'DEPARTED' | 'CANCELLED';

export interface Group {
  id: string;
  origin: string;
  destination: string;
  city: string | null;
  departureTime: string;
  totalSlots: number;
  availableSlots: number;
  estimatedFare: number;
  share: number;
  status: GroupStatus;
  womenOnly: boolean;
  description: string | null;
  isOrganizer: boolean;
  isMember: boolean;
  organizer: Person;
  members: (Person & { id: string; isOrganizer: boolean })[];
  olaLink: string | null;
  uberLink: string | null;
}

export interface Match {
  group: Group;
  score: number;
  reasons: string[];
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  read: boolean;
  groupId: string | null;
  createdAt: string;
}

export interface Place {
  name: string;
  lat?: number;
  lng?: number;
  city?: string;
}
