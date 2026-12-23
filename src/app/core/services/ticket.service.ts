import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Ticket, TicketPurchase, TicketPurchaseResponse, Payment } from '../models/ticket.model';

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
export class TicketService {
  private readonly apiBase = `${environment.apiBaseUrl}/tickets`;

  constructor(private http: HttpClient) {}

  purchase(body: TicketPurchase): Observable<TicketPurchaseResponse> {
    return this.http.post<TicketPurchaseResponse>(`${this.apiBase}`, body);
  }

  listMine(filters: { eventClassId?: number; status?: string; page?: number; perPage?: number } = {}): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/?${toParams(filters)}`);
  }

  getMine(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiBase}/${id}`);
  }

  adminList(filters: { status?: string; eventClassId?: number; userId?: number; code?: string; page?: number; perPage?: number } = {}): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/admin?${toParams(filters)}`);
  }

  adminVerify(code: string): Observable<any> {
    return this.http.post<any>(`${this.apiBase}/verify`, { code });
  }

  adminUncheck(id: number): Observable<any> {
    return this.http.patch<any>(`${this.apiBase}/admin/${id}/uncheck`, {});
  }

  download(id: number): Observable<Blob> {
    return this.http.get(`${this.apiBase}/${id}/download`, { responseType: 'blob' });
  }
}
