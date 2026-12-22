import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Payment } from '../models/payment.model';

function toParams(filters: Record<string, any>): string {
  const p: Record<string, string> = {};
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p[k] = String(v);
  });
  if (p['perPage']) {
    p['per_page'] = String(Math.min(Number(p['perPage']), 100));
    delete p['perPage'];
  }
  return new URLSearchParams(p).toString();
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly apiBase = `${environment.apiBaseUrl}/payments`;

  constructor(private http: HttpClient) {}

  listMine(filters: { status?: string; page?: number; perPage?: number } = {}): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/?${toParams(filters)}`);
  }

  getMine(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.apiBase}/${id}`);
  }

  refresh(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiBase}/${id}/refresh`, {});
  }

  adminList(filters: { status?: string; userId?: number; orderRef?: string; page?: number; perPage?: number } = {}): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/admin?${toParams(filters)}`);
  }

  adminUpdate(id: number, status: 'PAID' | 'EXPIRED'): Observable<Payment> {
    return this.http.patch<Payment>(`${this.apiBase}/admin/${id}`, { status });
  }
}
