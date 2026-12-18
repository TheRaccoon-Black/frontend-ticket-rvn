import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Event, EventClass, EventClassCreate } from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly apiBase = `${environment.apiBaseUrl}/events`;

  constructor(private http: HttpClient) {}

  // Public
  list(filters: { status?: string; featured?: boolean; page?: number; perPage?: number } = {}): Observable<any> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
    return this.http.get<any>(`${this.apiBase}/?${params.toString()}`);
  }

  getBySlug(slug: string): Observable<Event> {
    return this.http.get<Event>(`${this.apiBase}/${slug}`);
  }

  getClasses(eventId: number): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/${eventId}/classes`);
  }

  // Admin
  adminList(page = 1, perPage = 10): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/admin?page=${page}&perPage=${perPage}`);
  }

  adminCreate(data: any): Observable<Event> {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null) formData.append(k, String(v));
    });
    return this.http.post<Event>(`${this.apiBase}/admin`, formData);
  }

  adminUpdate(id: number, data: any): Observable<Event> {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null) formData.append(k, String(v));
    });
    return this.http.patch<Event>(`${this.apiBase}/admin/${id}`, formData);
  }

  adminDelete(id: number): Observable<any> {
    return this.http.delete(`${this.apiBase}/admin/${id}`);
  }

  // Event class
  createClass(eventId: number, data: EventClassCreate & { image?: File }): Observable<EventClass> {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (k === 'image' && v instanceof File) formData.append(k, v);
      else if (v !== undefined && v !== null) {
        formData.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v));
      }
    });
    return this.http.post<EventClass>(`${this.apiBase}/admin/${eventId}/classes`, formData);
  }
}
