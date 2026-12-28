import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { EventService } from '../../core/services/event.service';
import { Event, EventGalleryItem } from '../../core/models/event.model';
import { HeaderComponent } from '../../shared/components/header.component';
import { FooterComponent } from '../../shared/components/footer.component';

interface GalleryEntry {
  item: EventGalleryItem;
  event: Event;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, HeaderComponent, FooterComponent],
  selector: 'app-gallery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="gallery-page">

      <app-header></app-header>

      <div class="gallery-hero">
        <p class="gallery-hero-eyebrow">Event Gallery</p>
        <h1 class="gallery-hero-title">Moments from the floor</h1>
        <p class="gallery-hero-sub">
          A curated look at the events we have produced — pick an event to see its photos.
        </p>
      </div>

      @if (fetching()) {
        <div class="gallery-loading"><div class="events-spinner"></div></div>
      } @else {
        <div class="gallery-filter-bar">
          <label class="gallery-filter-label">Event</label>
          <select
            class="gallery-filter-select"
            [ngModel]="selectedEventId()"
            (ngModelChange)="onSelectEvent($event)"
          >
            <option [ngValue]="0">All events</option>
            @for (ev of filterableEvents(); track ev.id) {
              <option [ngValue]="ev.id">{{ ev.title }}</option>
            }
          </select>
        </div>

        @if (entries().length === 0) {
          <div class="gallery-empty">
            <p>No photos yet. New gallery uploads will appear here.</p>
            <a routerLink="/events" class="btn btn-primary">Browse Events</a>
          </div>
        } @else {
          <div class="gallery-grid">
            @for (entry of entries(); track entry.item.id) {
              <figure class="gallery-item">
                <div class="gallery-item-frame">
                  <img [src]="entry.item.url" [alt]="entry.item.caption || entry.event.title" loading="lazy">
                </div>
                <figcaption class="gallery-item-caption">
                  @if (entry.item.caption) {
                    <span class="gallery-item-cap">{{ entry.item.caption }}</span>
                  }
                  <a [routerLink]="['/events', entry.event.slug]" class="gallery-item-event">{{ entry.event.title }}</a>
                </figcaption>
              </figure>
            }
          </div>
        }
      }

      <app-footer></app-footer>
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
export class GalleryComponent implements OnInit, OnDestroy {
  /** Events that own at least one gallery photo (used for the filter dropdown). */
  filterableEvents = signal<Event[]>([]);
  entries = signal<GalleryEntry[]>([]);
  selectedEventId = signal(0);
  fetching = signal(true);

  private allEvents = signal<Event[]>([]);
  private eventService = inject(EventService);
  private subs: Subscription[] = [];
  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    document.title = 'Gallery — RVN Ticket';

    this.subs.push(
      this.eventService.list({ perPage: 100 }).pipe(takeUntil(this.destroy$)).subscribe({
        next: (events) => {
          this.allEvents.set(events);
          this.filterableEvents.set(
            events.filter((e) => e.gallery && e.gallery.length > 0),
          );
          this.entries.set(this.buildEntries(events, 0));
          this.fetching.set(false);
        },
        error: () => this.fetching.set(false),
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSelectEvent(id: number): void {
    this.selectedEventId.set(id);
    this.entries.set(this.buildEntries(this.allEvents(), id));
  }

  private buildEntries(events: Event[], eventId: number): GalleryEntry[] {
    const source = eventId === 0 ? events : events.filter((e) => e.id === eventId);
    return source
      .filter((e) => e.gallery && e.gallery.length > 0)
      .flatMap((e) => e.gallery!.map((g) => ({ item: g, event: e })));
  }
}
