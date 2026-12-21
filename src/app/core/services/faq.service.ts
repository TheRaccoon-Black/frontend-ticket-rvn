import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
}

@Injectable({ providedIn: 'root' })
export class FaqService {
  private readonly apiBase = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  list(): Observable<Faq[]> {
    return this.http.get<any>(`${this.apiBase}/faq`).pipe(
      map((res) => res.data?.faqs || []),
      catchError(() => of([] as Faq[]))
    );
  }
}
