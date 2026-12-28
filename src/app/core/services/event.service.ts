import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Event, EventClass, EventClassCreate, EventGalleryItem } from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly apiBase = `${environment.apiBaseUrl}/events`;

  constructor(private http: HttpClient) {}

  private resolveUrl(path: string | null | undefined): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${environment.uploadBaseUrl}${path}`;
  }

  private hydrate(e: any): Event {
    if (!e) return e;
    e.coverImage = this.resolveUrl(e.coverImage);
    if (e.ticketClasses) {
      e.ticketClasses = e.ticketClasses.map((cls: any) => {
        cls.image = this.resolveUrl(cls.image);
        return cls;
      });
    }
    if (e.gallery) {
      e.gallery = e.gallery.map((g: any) => {
        g.url = this.resolveUrl(g.url);
        return g;
      });
    }
    return e as Event;
  }

  getGallery(eventId: number): Observable<EventGalleryItem[]> {
    return this.http.get<any>(`${this.apiBase}/${eventId}/gallery`).pipe(
      map((res) => {
        const items = (res.data?.gallery || []).map((g: any) => {
          g.url = this.resolveUrl(g.url);
          return g;
        });
        return items;
      }),
    );
  }

  adminCreateGallery(eventId: number, data: { image?: File; url?: string; caption?: string; sortOrder?: number }): Observable<EventGalleryItem> {
    const formData = new FormData();
    if (data.image) formData.append('image', data.image);
    if (data.url) formData.append('url', data.url);
    if (data.caption !== undefined) formData.append('caption', String(data.caption));
    if (data.sortOrder !== undefined) formData.append('sortOrder', String(data.sortOrder));
    return this.http.post<any>(`${this.apiBase}/admin/${eventId}/gallery`, formData).pipe(
      map((res) => {
        const item = res.data?.galleryItem || res.data;
        item.url = this.resolveUrl(item.url);
        return item;
      }),
    );
  }

  adminUpdateGallery(galleryId: number, data: { image?: File; url?: string; caption?: string; sortOrder?: number }): Observable<EventGalleryItem> {
    const formData = new FormData();
    if (data.image) formData.append('image', data.image);
    if (data.url) formData.append('url', data.url);
    if (data.caption !== undefined) formData.append('caption', String(data.caption));
    if (data.sortOrder !== undefined) formData.append('sortOrder', String(data.sortOrder));
    return this.http.patch<any>(`${this.apiBase}/admin/gallery/${galleryId}`, formData).pipe(
      map((res) => {
        const item = res.data?.galleryItem || res.data;
        item.url = this.resolveUrl(item.url);
        return item;
      }),
    );
  }

  adminDeleteGallery(galleryId: number): Observable<any> {
    return this.http.delete(`${this.apiBase}/admin/gallery/${galleryId}`);
  }

  list(filters: { status?: string; featured?: boolean; search?: string; page?: number; perPage?: number } = {}): Observable<Event[]> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
    const url = `${this.apiBase}?${params.toString()}`;
    return this.http.get<any>(url).pipe(
      map((res) => (res.data?.events || []).map((e: any) => this.hydrate(e))),
      catchError((err) => {
        console.error('[EventService] list() error:', err);
        return of([] as Event[]);
      })
    );
  }

  getBySlug(slug: string): Observable<Event> {
    return this.http.get<any>(`${this.apiBase}/${slug}`).pipe(
      map((res) => this.hydrate(res.data?.event || res.data)),
    );
  }

  getClasses(eventId: number): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/${eventId}/classes`);
  }

  adminList(page = 1, perPage = 10, filters: { status?: string; search?: string; featured?: boolean } = {}): Observable<any> {
    const params: string[] = [`page=${page}`, `per_page=${perPage}`];
    if (filters.status) params.push(`status=${filters.status}`);
    if (filters.search) params.push(`search=${encodeURIComponent(filters.search)}`);
    if (filters.featured !== undefined) params.push(`featured=${filters.featured ? 'true' : 'false'}`);
    return this.http.get<any>(`${this.apiBase}/admin?${params.join('&')}`).pipe(
      map((res) => {
        if (res.data?.events) res.data.events = res.data.events.map((e: any) => this.hydrate(e));
        return res;
      }),
    );
  }

  adminCreate(data: any): Observable<Event> {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null) formData.append(k, String(v));
    });
    return this.http.post<Event>(`${this.apiBase}/admin`, formData);
  }

  adminCreateWithFile(file: File, data: any): Observable<Event> {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null) formData.append(k, String(v));
    });
    formData.append('coverImage', file);
    return this.http.post<Event>(`${this.apiBase}/admin`, formData);
  }

  adminUpdateWithFile(id: number, file: File, data: any): Observable<Event> {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null) formData.append(k, String(v));
    });
    formData.append('coverImage', file);
    return this.http.patch<Event>(`${this.apiBase}/admin/${id}`, formData);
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

  updateClass(classId: number, data: any, file?: File): Observable<EventClass> {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (k === 'image' && v instanceof File) formData.append(k, v);
      else if (v !== undefined && v !== null) {
        formData.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v));
      }
    });
    if (file) formData.append('image', file);
    return this.http.patch<EventClass>(`${this.apiBase}/admin/classes/${classId}`, formData);
  }

  deleteClass(classId: number): Observable<any> {
    return this.http.delete(`${this.apiBase}/admin/classes/${classId}`);
  }
}
