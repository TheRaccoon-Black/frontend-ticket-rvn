import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, UserCreate, UserUpdate, LoginResponse } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiBase = `${environment.apiBaseUrl}/auth`;
  private readonly userKey = 'tiket_user';
  private readonly tokenKey = 'tiket_token';

  private readonly currentUserSubject: BehaviorSubject<User | null>;
  currentUser$: Observable<User | null>;
  private http: HttpClient;
  private router: Router;

  constructor(http: HttpClient, router: Router) {
    this.http = http;
    this.router = router;
    this.currentUserSubject = new BehaviorSubject<User | null>(this.loadUser());
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private loadUser(): User | null {
    try {
      const raw = localStorage.getItem(this.userKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  hasToken(): boolean {
    return !!this.getToken();
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiBase}/login`, { email, password }).pipe(
      tap((res: any) => {
        const user = res?.data?.user ?? res?.user;
        const token = res?.data?.token ?? res?.token;
        if (user && token) this.setSession(user, token);
      }),
      catchError((err) => {
        if (err.error?.error?.message) {
          this.router.navigate(['/login'], { queryParams: { error: err.error.error.message } });
        }
        throw err;
      })
    );
  }

  register(data: UserCreate): Observable<User> {
    return this.http.post<User>(`${this.apiBase}/register`, data).pipe(
      tap((user) => this.currentUserSubject.next(user)),
      catchError((err) => {
        if (err.error?.error?.message) {
          this.router.navigate(['/register'], { queryParams: { error: err.error.error.message } });
        }
        throw err;
      })
    );
  }

  me(): Observable<User> {
    return this.http.get<User>(`${this.apiBase}/me`).pipe(
      tap((user) => {
        const token = this.getToken();
        if (token) this.setSession(user, token);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.userKey);
    localStorage.removeItem(this.tokenKey);
    this.currentUserSubject.next(null);
    this.router.navigate(['/']);
  }

  private setSession(user: User, token: string): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
    localStorage.setItem(this.tokenKey, token);
    this.currentUserSubject.next(user);
  }
}
