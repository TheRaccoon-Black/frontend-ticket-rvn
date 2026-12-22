import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, UserCreate, UserUpdate } from '../models/user.model';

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
export class UserService {
  readonly apiBase = `${environment.apiBaseUrl}/users`;

  constructor(private http: HttpClient) {}

  createWithFile(file: File, data: Record<string, any>): Observable<any> {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    fd.append('avatar', file);
    return this.http.post<any>(this.apiBase, fd);
  }

  updateWithFile(id: number, file: File, data: Record<string, any>): Observable<any> {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    fd.append('avatar', file);
    return this.http.patch<any>(`${this.apiBase}/${id}`, fd);
  }

  list(filters: { role?: string; status?: string; search?: string; page?: number; perPage?: number } = {}): Observable<any> {
    return this.http.get<any>(`${this.apiBase}?${toParams(filters)}`);
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/${id}`);
  }

  create(data: UserCreate & { role: string }): Observable<User> {
    return this.http.post<User>(`${this.apiBase}`, data);
  }

  update(id: number, data: Partial<UserUpdate> & { role?: string; status?: string }): Observable<User> {
    return this.http.patch<User>(`${this.apiBase}/${id}`, data);
  }

  deactivate(id: number): Observable<User> {
    return this.http.patch<User>(`${this.apiBase}/${id}`, { status: 'DEACTIVATED' });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiBase}/${id}`);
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
