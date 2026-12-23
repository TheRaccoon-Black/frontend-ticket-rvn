import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { EventService } from '../../core/services/event.service';
import { Event } from '../../core/models/event.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { SpinnerComponent } from '../../shared/components/spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PageHeaderComponent, SpinnerComponent, EmptyStateComponent],
  selector: 'app-user-events',
  template: `
    <app-page-header title="Browse Events" subtitle="Discover upcoming events and grab your tickets" variant="user" />

        <!-- Filter bar -->
        <div class="browse-toolbar">
          <div class="browse-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              type="text"
              [ngModel]="search()"
              (ngModelChange)="onSearch($event)"
              placeholder="Search by title or venue..."
            >
          </div>
          <div class="browse-chips">
            <button class="browse-chip" [class.browse-chip--active]="status() === ''" (click)="setStatus('')">All</button>
            <button class="browse-chip" [class.browse-chip--active]="status() === 'UPCOMING'" (click)="setStatus('UPCOMING')">Upcoming</button>
            <button class="browse-chip" [class.browse-chip--active]="status() === 'ONGOING'" (click)="setStatus('ONGOING')">Ongoing</button>
            <button class="browse-chip" [class.browse-chip--active]="status() === 'PAST'" (click)="setStatus('PAST')">Past</button>
          </div>
          <label class="browse-featured">
            <input type="checkbox" [ngModel]="featured()" (ngModelChange)="toggleFeatured($event)">
            <span>Featured only</span>
          </label>
        </div>

        <!-- Results -->
        @if (fetching()) {
          <app-spinner text="Loading events…" />
        } @else if (events().length === 0) {
          <app-empty-state variant="user">No events found. Try adjusting your filters.</app-empty-state>
        } @else {
          <div class="browse-grid">
            @for (ev of events(); track ev.id) {
              <a [routerLink]="['/events', ev.slug]" class="browse-card">
                <div class="browse-card-cover">
                  @if (ev.coverImage) {
                    <img [src]="resolveUrl(ev.coverImage)" [alt]="ev.title">
                  } @else {
                    <div class="browse-card-cover-placeholder">
                      <span>{{ ev.title.charAt(0) }}</span>
                    </div>
                  }
                  @if (ev.isFeatured) {
                    <span class="browse-card-featured">★ Featured</span>
                  }
                </div>
                <div class="browse-card-body">
                  <div class="browse-card-meta">
                    <span class="browse-card-date">{{ ev.eventDate | date: 'mediumDate' }}</span>
                    @if (ev.service) {
                      <span class="browse-card-service">{{ ev.service?.name }}</span>
                    }
                  </div>
                  <h3 class="browse-card-title">{{ ev.title }}</h3>
                  <p class="browse-card-venue">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    {{ ev.venue }}
                  </p>
                  <p class="browse-card-desc">{{ ev.description | slice: 0 : 80 }}...</p>
                  @if (ev.ticketClasses?.length) {
                    <div class="browse-card-price">
                      From <strong>Rp {{ ev.ticketClasses[0].price | number }}</strong>
                    </div>
                  }
                </div>
              </a>
            }
          </div>
        }
  `,
})
export class UserEventsComponent implements OnInit, OnDestroy {
  events = signal<Event[]>([]);
  search = signal('');
  status = signal('UPCOMING');
  featured = signal(false);
  fetching = signal(false);

  private eventService = inject(EventService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly search$ = new Subject<string>();
  private readonly destroy$ = new Subject<void>();
  private currentSub: Subscription | null = null;

  ngOnInit(): void {
    this.search$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe((term) => {
      this.search.set(term);
      this.fetchEvents();
    });

    this.fetchEvents();
  }

  ngOnDestroy(): void {
    this.currentSub?.unsubscribe();
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(term: string): void {
    this.search$.next(term);
  }

  setStatus(status: string): void {
    this.status.set(status);
    this.fetchEvents();
  }

  toggleFeatured(value: boolean): void {
    this.featured.set(value);
    this.fetchEvents();
  }

  private fetchEvents(): void {
    const filters: { status?: string; featured?: boolean; search?: string } = {
      featured: this.featured() || undefined,
      search: this.search() || undefined,
    };
    if (this.status()) filters.status = this.status();

    this.currentSub?.unsubscribe();
    this.fetching.set(true);

    this.currentSub = this.eventService.list(filters).subscribe({
      next: (events) => {
        this.events.set(events);
        this.fetching.set(false);
      },
      error: () => {
        this.fetching.set(false);
      },
    });
  }

  resolveUrl(url: string | null): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${environment.apiBaseUrl.replace(/\/api$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;
  }
}
