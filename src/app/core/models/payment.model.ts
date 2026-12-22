import { Event } from './event.model';

export type PaymentMethod = 'VA' | 'CARD' | 'E-WALLET' | 'CASH';

export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'EXPIRED'
  | 'CANCELLED';

export interface Payment {
  id: number;
  invoiceNumber: string;
  orderId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  event: Event | null;
  eventClass: EventClassRef | null;
  user: UserRef | null;
  paidAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EventClassRef {
  id: number;
  name: string;
  price: number;
}

export interface UserRef {
  id: number;
  email: string;
  name: string;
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
