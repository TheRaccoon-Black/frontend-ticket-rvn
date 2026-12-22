import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Payment } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private apiBase = '/api';

  getPayments(): Observable<Payment[]> {
    return this.http.get<any>(`${this.apiBase}/admin/payments`).pipe(
      map((res: any) => res.data || []),
      catchError((err) => { console.error('[AdminService] getPayments:', err); throw err; })
    );
  }
}
