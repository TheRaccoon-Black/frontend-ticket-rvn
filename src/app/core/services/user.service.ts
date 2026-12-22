import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, UserCreate, UserUpdate } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly apiBase = `${environment.apiBaseUrl}/users`;

  constructor(private http: HttpClient) {}

  list(filters: { role?: string; status?: string; page?: number; perPage?: number } = {}): Observable<any> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
    });
    return this.http.get<any>(`${this.apiBase}/admin?${params.toString()}`);
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/admin/${id}`);
  }

  create(data: UserCreate & { role: string }): Observable<User> {
    return this.http.post<User>(`${this.apiBase}/admin`, data);
  }

  update(id: number, data: Partial<UserUpdate> & { role?: string; status?: string }): Observable<User> {
    return this.http.patch<User>(`${this.apiBase}/admin/${id}`, data);
  }

  deactivate(id: number): Observable<User> {
    return this.http.patch<User>(`${this.apiBase}/admin/${id}`, { status: 'DEACTIVATED' });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiBase}/admin/${id}`);
  }

  me(): Observable<User> {
    return this.http.get<any>(`${this.apiBase.replace('/users', '/auth')}/me`).pipe(
      map((res: any) => res.data || res)
    );
  }

  updateMe(data: UserUpdate): Observable<User> {
    return this.http.patch<any>(`${this.apiBase.replace('/users', '/auth')}/me`, data).pipe(
      map((res: any) => res.data || res)
    );
  }
}
