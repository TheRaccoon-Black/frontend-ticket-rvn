import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Company {
  id: number;
  name: string;
  tagline: string | null;
  about: string | null;
  logo: string | null;
  heroImage: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  socialLinks: Record<string, string> | null;
  mission: string | null;
  vision: string | null;
  services?: Service[];
}

export interface Service {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
}

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private readonly apiBase = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  private resolveUrl(path: string | null | undefined): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${environment.uploadBaseUrl}${path}`;
  }

  private hydrate(company: Company | null): Company | null {
    if (!company) return company;
    company.logo = this.resolveUrl(company.logo);
    company.heroImage = this.resolveUrl(company.heroImage);
    if (company.services) {
      company.services = company.services.map((s) => {
        s.icon = this.resolveUrl(s.icon) as string;
        return s;
      });
    }
    return company;
  }

  get(): Observable<{ company: Company | null; services: Service[] }> {
    return this.http.get<any>(`${this.apiBase}/company`).pipe(
      map((res) => {
        const company = this.hydrate(res.data?.company || null);
        return {
          company,
          services: company?.services || [],
        };
      }),
      catchError(() => of({ company: null, services: [] as Service[] }))
    );
  }

  listServices(): Observable<Service[]> {
    return this.http.get<any>(`${this.apiBase}/services`).pipe(
      map((res) => res.data?.services || []),
      catchError(() => of([] as Service[]))
    );
  }

  adminUpdate(formData: FormData): Observable<Company> {
    return this.http.patch<any>(`${this.apiBase}/company/admin`, formData).pipe(
      map((res) => res.data?.company as Company),
      catchError((err) => {
        console.error('[CompanyService] adminUpdate error:', err);
        throw err;
      })
    );
  }
}
