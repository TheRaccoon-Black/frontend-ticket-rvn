export type TicketStatus = 'PENDING' | 'ACTIVE' | 'CHECKED_IN' | 'EXPIRED';

export interface Ticket {
  id: number;
  code: string;
  userId: number;
  eventClassId: number;
  unitPrice: number;
  total: number;
  status: TicketStatus;
  checkedInAt: string | null;
  checkedInBy: number | null;
  createdAt: string;
  user?: { id: number; name: string; email: string; avatar: string | null };
  eventClass?: {
    id: number;
    name: string;
    price: number;
    capacity: number | null;
    soldCount: number;
    event: { id: number; title: string; slug: string; status: string; eventDate: string; venue: string };
  };
}

export interface TicketPurchase {
  eventClassId: number;
  quantity: number;
}

export interface TicketPurchaseResponse {
  tickets: Ticket[];
  payment: Payment | null;
  snapUrl: string | null;
}

export type PaymentStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED';

export interface Payment {
  id: number;
  orderRef: string;
  amount: number;
  status: PaymentStatus;
  snapUrl: string | null;
  paidAt: string | null;
  expiredAt: string | null;
  ticketIds: number[];
  createdAt: string;
  updatedAt: string;
  user?: { id: number; name: string; email: string; avatar: string | null };
  tickets?: Ticket[];
}
