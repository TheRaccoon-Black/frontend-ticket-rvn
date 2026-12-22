import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Testimonial {
  id: number;
  name: string;
  role: string | null;
  content: string;
  avatar: string | null;
  rating: number;
  isFeatured: boolean;
}

export interface ServiceItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string | null;
  sortOrder: number | null;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AdminContentService {
  private readonly apiBase = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  // ─── Testimonials ───────────────────────────────────────────────────────

  listTestimonials(): Observable<Testimonial[]> {
    return this.http.get<any>(`${this.apiBase}/testimonials/admin`).pipe(
      map((res) => res.data?.testimonials || []),
      catchError(() => of([] as Testimonial[]))
    );
  }

  createTestimonial(formData: FormData): Observable<Testimonial> {
    return this.http.post<any>(`${this.apiBase}/testimonials/admin`, formData).pipe(
      map((res) => res.data as Testimonial),
      catchError((err) => { console.error('[AdminContent] createTestimonial:', err); throw err; })
    );
  }

  updateTestimonial(id: number, formData: FormData): Observable<Testimonial> {
    return this.http.patch<any>(`${this.apiBase}/testimonials/admin/${id}`, formData).pipe(
      map((res) => res.data as Testimonial),
      catchError((err) => { console.error('[AdminContent] updateTestimonial:', err); throw err; })
    );
  }

  deleteTestimonial(id: number): Observable<void> {
    return this.http.delete<any>(`${this.apiBase}/testimonials/admin/${id}`).pipe(
      map(() => undefined as void),
      catchError((err) => { console.error('[AdminContent] deleteTestimonial:', err); throw err; })
    );
  }

  // ─── Services ───────────────────────────────────────────────────────────

  listServices(): Observable<ServiceItem[]> {
    return this.http.get<any>(`${this.apiBase}/services/admin`).pipe(
      map((res) => res.data?.services || []),
      catchError(() => of([] as ServiceItem[]))
    );
  }

  createService(formData: FormData): Observable<ServiceItem> {
    return this.http.post<any>(`${this.apiBase}/services/admin`, formData).pipe(
      map((res) => res.data as ServiceItem),
      catchError((err) => { console.error('[AdminContent] createService:', err); throw err; })
    );
  }

  updateService(id: number, formData: FormData): Observable<ServiceItem> {
    return this.http.patch<any>(`${this.apiBase}/services/admin/${id}`, formData).pipe(
      map((res) => res.data as ServiceItem),
      catchError((err) => { console.error('[AdminContent] updateService:', err); throw err; })
    );
  }

  deleteService(id: number): Observable<void> {
    return this.http.delete<any>(`${this.apiBase}/services/admin/${id}`).pipe(
      map(() => undefined as void),
      catchError((err) => { console.error('[AdminContent] deleteService:', err); throw err; })
    );
  }

  // ──�� FAQ ────────────────────────────────────────────────────────────────

  listFaq(): Observable<FaqItem[]> {
    return this.http.get<any>(`${this.apiBase}/faq/admin`).pipe(
      map((res) => res.data?.faqs || []),
      catchError(() => of([] as FaqItem[]))
    );
  }

  createFaq(body: {
    question: string;
    answer: string;
    category?: string;
    sortOrder?: number;
  }): Observable<FaqItem> {
    return this.http.post<any>(`${this.apiBase}/faq/admin`, body).pipe(
      map((res) => res.data as FaqItem),
      catchError((err) => { console.error('[AdminContent] createFaq:', err); throw err; })
    );
  }

  updateFaq(id: number, body: Partial<{
    question: string;
    answer: string;
    category: string;
    sortOrder: number;
  }>): Observable<FaqItem> {
    return this.http.patch<any>(`${this.apiBase}/faq/admin/${id}`, body).pipe(
      map((res) => res.data as FaqItem),
      catchError((err) => { console.error('[AdminContent] updateFaq:', err); throw err; })
    );
  }

  deleteFaq(id: number): Observable<void> {
    return this.http.delete<any>(`${this.apiBase}/faq/admin/${id}`).pipe(
      map(() => undefined as void),
      catchError((err) => { console.error('[AdminContent] deleteFaq:', err); throw err; })
    );
  }

  // ─── Contact Messages ───────────────────────────────────────────────────

  listContactMessages(): Observable<ContactMessage[]> {
    return this.http.get<any>(`${this.apiBase}/contact/admin`).pipe(
      map((res) => res.data?.messages || []),
      catchError(() => of([] as ContactMessage[]))
    );
  }

  markAsRead(id: number): Observable<void> {
    return this.http.patch<any>(`${this.apiBase}/contact/admin/${id}`, {}).pipe(
      map(() => undefined as void),
      catchError((err) => { console.error('[AdminContent] markAsRead:', err); throw err; })
    );
  }

  deleteContactMessage(id: number): Observable<void> {
    return this.http.delete<any>(`${this.apiBase}/contact/admin/${id}`).pipe(
      map(() => undefined as void),
      catchError((err) => { console.error('[AdminContent] deleteContactMessage:', err); throw err; })
    );
  }
}
