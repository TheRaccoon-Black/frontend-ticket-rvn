export type EventStatus = 'DRAFT' | 'UPCOMING' | 'ONGOING' | 'PAST' | 'CANCELLED';

export interface EventClass {
  id: number;
  name: string;
  description: string | null;
  location: string | null;
  benefits: string[];
  price: number;
  capacity: number | null;
  image: string | null;
  soldCount: number;
  eventId: number;
}

export interface Event {
  id: number;
  title: string;
  slug: string;
  description: string;
  coverImage: string | null;
  venue: string;
  eventDate: string;
  status: EventStatus;
  isFeatured: boolean;
  serviceId: number | null;
  service?: { id: number; name: string; slug: string; description?: string; icon: string | null };
  ticketClasses: EventClass[];
}

export interface EventCreate {
  title: string;
  slug?: string;
  description: string;
  coverImage?: string;
  venue: string;
  eventDate: string;
  status?: EventStatus;
  isFeatured?: boolean;
  serviceId?: number | null;
}

export interface EventClassCreate {
  name: string;
  description?: string;
  location?: string;
  benefits?: string[];
  price?: number;
  capacity?: number | null;
  image?: string;
}
