import { Component, OnInit, OnDestroy, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { EventService } from '../../core/services/event.service';
import { Event } from '../../core/models/event.model';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-events',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="events-page">

      <nav class="nav">
        <a routerLink="/" class="nav-brand">
          <span class="nav-brand-mark">R</span>
          RVN<span class="nav-brand-thin">·TICKET</span>
        </a>
        <div class="nav-links">
          <a routerLink="/" class="nav-link">Home</a>
          <a routerLink="/login" class="nav-link">Sign In</a>
          <a routerLink="/register" class="nav-link nav-cta">Register</a>
        </div>
      </nav>

      <div class="events-hero">
        <p class="events-hero-eyebrow">Upcoming Events</p>
        <h1 class="events-hero-title">
          @if (events().length) {
            {{ events().length }} events coming up
          } @else {
            Browse events
          }
        </h1>
        <p class="events-hero-sub">
          Pick an event, grab your tickets, and check in with QR.
        </p>
      </div>

      <!-- Filter bar -->
      <div class="events-filter-bar">
        <div class="events-filter-search">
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
        <div class="events-filter-group">
          <button
            class="events-filter-chip"
            [class.events-filter-chip--active]="status() === ''"
            (click)="setStatus('')"
          >All</button>
          <button
            class="events-filter-chip"
            [class.events-filter-chip--active]="status() === 'UPCOMING'"
            (click)="setStatus('UPCOMING')"
          >Upcoming</button>
          <button
            class="events-filter-chip"
            [class.events-filter-chip--active]="status() === 'ONGOING'"
            (click)="setStatus('ONGOING')"
          >Ongoing</button>
          <button
            class="events-filter-chip"
            [class.events-filter-chip--active]="status() === 'PAST'"
            (click)="setStatus('PAST')"
          >Past</button>
        </div>
        <label class="events-filter-featured">
          <input
            type="checkbox"
            [ngModel]="featured()"
            (ngModelChange)="toggleFeatured($event)"
          >
          <span>Featured only</span>
        </label>
      </div>

      <!-- Loading bar -->
      <div class="events-fetch-bar" [class.events-fetch-bar--active]="fetching()">
        <div class="events-fetch-bar-fill"></div>
      </div>

      <!-- Results — grid always rendered, fades during refetch -->
      <div class="events-results" [class.events-results--dimmed]="fetching()">
        @if (events().length === 0 && !fetching()) {
          <div class="events-empty">
            <p>No events found. Try adjusting your filters.</p>
            <a routerLink="/" class="btn btn-primary">Back to Home</a>
          </div>
        } @else {
          <div class="events-grid">
            @for (ev of events(); track ev.id) {
              <a [routerLink]="['/events', ev.slug]" class="event-card">
                <div class="event-card-cover">
                  @if (ev.coverImage) {
                    <img [src]="ev.coverImage" [alt]="ev.title">
                  } @else {
                    <div class="event-card-cover-placeholder">
                      <span>{{ ev.title.charAt(0) }}</span>
                    </div>
                  }
                  @if (ev.isFeatured) {
                    <span class="event-card-featured">★ Featured</span>
                  }
                </div>
                <div class="event-card-body">
                  <div class="event-card-meta">
                    <span class="event-card-date">{{ ev.eventDate | date: 'mediumDate' }}</span>
                    @if (ev.service) {
                      <span class="event-card-service">{{ ev.service?.name }}</span>
                    }
                  </div>
                  <h3 class="event-card-title">{{ ev.title }}</h3>
                  <p class="event-card-venue">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    {{ ev.venue }}
                  </p>
                  <p class="event-card-desc">{{ ev.description | slice: 0 : 80 }}...</p>
                  @if (ev.ticketClasses?.length) {
                    <div class="event-card-price">
                      From <strong>Rp {{ ev.ticketClasses[0].price | number }}</strong>
                    </div>
                  }
                </div>
              </a>
            }
          </div>
        }
      </div>

      <section class="footer">
        <div class="footer-bottom">
          <p>&copy; 2026 RVN Management. All rights reserved.</p>
        </div>
      </section>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font-body);
    }
  `,
})
export class EventsComponent implements OnInit, OnDestroy {
  events = signal<Event[]>([]);
  search = signal('');
  status = signal('UPCOMING');
  featured = signal(false);
  fetching = signal(false);

  private eventService = inject(EventService);
  private readonly search$ = new Subject<string>();
  private destroy$ = new Subject<void>();
  private currentSub: Subscription | null = null;

  ngOnInit(): void {
    document.title = 'Events — RVN Ticket';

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
    console.log('[EventsComponent] fetchEvents filters:', JSON.stringify(filters));

    this.currentSub?.unsubscribe();
    this.fetching.set(true);

    this.currentSub = this.eventService.list(filters).subscribe({
      next: (events) => {
        console.log('[EventsComponent] got', events.length, 'events');
        this.events.set(events);
        this.fetching.set(false);
      },
      error: (err) => {
        console.error('[EventsComponent] fetch error:', err);
        this.fetching.set(false);
      },
    });
  }
}
