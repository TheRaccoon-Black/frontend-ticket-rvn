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

@Injectable({ providedIn: 'root' })
export class TestimonialService {
  private readonly apiBase = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  list(featuredOnly = false): Observable<Testimonial[]> {
    const url = `${this.apiBase}/testimonials${featuredOnly ? '?featured=true' : ''}`;
    return this.http.get<any>(url).pipe(
      map((res) => res.data?.testimonials || []),
      catchError(() => of([] as Testimonial[]))
    );
  }
}
