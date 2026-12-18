import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Payment } from '../models/ticket.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly apiBase = `${environment.apiBaseUrl}/payments`;

  constructor(private http: HttpClient) {}

  listMine(filters: { status?: string; page?: number; perPage?: number } = {}): Observable<any> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
    return this.http.get<any>(`${this.apiBase}/?${params.toString()}`);
  }

  getMine(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.apiBase}/${id}`);
  }

  refresh(id: number): Observable<any> {
    return this.http.post<any>(`${this.apiBase}/${id}/refresh`, {});
  }

  // Admin
  adminList(filters: { status?: string; userId?: number; orderRef?: string; page?: number; perPage?: number } = {}): Observable<any> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
    return this.http.get<any>(`${this.apiBase}/admin?${params.toString()}`);
  }

  adminUpdate(id: number, status: 'PAID' | 'EXPIRED'): Observable<Payment> {
    return this.http.patch<Payment>(`${this.apiBase}/admin/${id}`, { status });
  }
}
