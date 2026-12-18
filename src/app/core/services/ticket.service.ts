import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Ticket, TicketPurchase, TicketPurchaseResponse, Payment } from '../models/ticket.model';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly apiBase = `${environment.apiBaseUrl}/tickets`;

  constructor(private http: HttpClient) {}

  purchase(body: TicketPurchase): Observable<TicketPurchaseResponse> {
    return this.http.post<TicketPurchaseResponse>(`${this.apiBase}`, body);
  }

  listMine(filters: { eventClassId?: number; status?: string; page?: number; perPage?: number } = {}): Observable<any> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
    return this.http.get<any>(`${this.apiBase}/?${params.toString()}`);
  }

  getMine(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiBase}/${id}`);
  }

  // Admin
  adminList(filters: { status?: string; eventClassId?: number; userId?: number; code?: string; page?: number; perPage?: number } = {}): Observable<any> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
    return this.http.get<any>(`${this.apiBase}/admin?${params.toString()}`);
  }

  adminVerify(code: string): Observable<any> {
    return this.http.post<any>(`${this.apiBase}/verify`, { code });
  }
}
