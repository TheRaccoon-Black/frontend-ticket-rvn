export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED';

export interface TicketRef {
  id: number;
  code: string;
  status: string;
  unitPrice: number;
  total: number;
  createdAt: string;
  eventClass: {
    id: number;
    name: string;
    price: number;
    capacity: number;
    soldCount: number;
    event?: {
      id: number;
      title: string;
      slug: string;
      status: string;
      eventDate: string;
      venue: string;
    } | null;
  };
}

export interface UserRef {
  id: number;
  name: string;
  email: string;
  avatar?: string | null;
}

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
  user: UserRef | null;
  tickets: TicketRef[];
}

export const PaymentStatusColor: Record<PaymentStatus, string> = {
  PENDING: '#f59e0b',
  PAID: '#10b981',
  FAILED: '#ef4444',
  EXPIRED: '#6b7280',
  CANCELLED: '#f87171',
};

export function formatRupiah(amount: number): string {
  return 'IDR ' + amount.toLocaleString('id-ID');
}
