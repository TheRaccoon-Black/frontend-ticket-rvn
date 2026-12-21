import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Event, EventClass, EventClassCreate } from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly apiBase = `${environment.apiBaseUrl}/events`;

  constructor(private http: HttpClient) {}

  list(filters: { status?: string; featured?: boolean; search?: string; page?: number; perPage?: number } = {}): Observable<Event[]> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
    const url = `${this.apiBase}?${params.toString()}`;
    return this.http.get<any>(url).pipe(
      map((res) => res.data?.events || []),
      catchError((err) => {
        console.error('[EventService] list() error:', err);
        return of([] as Event[]);
      })
    );
  }

  getBySlug(slug: string): Observable<Event> {
    return this.http.get<any>(`${this.apiBase}/${slug}`).pipe(
      map((res) => res.data?.event || res.data),
    );
  }

  getClasses(eventId: number): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/${eventId}/classes`);
  }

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
