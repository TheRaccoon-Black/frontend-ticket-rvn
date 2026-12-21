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
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventService } from '../../core/services/event.service';
import { TicketService } from '../../core/services/ticket.service';
import { Event, EventClass } from '../../core/models/event.model';
import { TicketPurchaseResponse } from '../../core/models/ticket.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { Subscription } from 'rxjs';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent],
  selector: 'app-event-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="event-detail-page">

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

      @if (loading()) {
        <div class="event-detail-loading">
          <div class="events-spinner"></div>
          <p>Loading event...</p>
        </div>
      } @else if (!event()) {
        <div class="event-detail-empty">
          <p>Event not found.</p>
          <a routerLink="/" class="btn btn-primary">Back to Home</a>
        </div>
      } @else {
        <div class="event-detail-wrap">

          <div class="event-detail-main">

            <a routerLink="/events" class="event-back">← All events</a>

            @if (event()?.coverImage) {
              <div class="event-cover">
                <img [src]="event()?.coverImage" [alt]="event()?.title">
              </div>
            }

            <div class="event-info">

              <!-- Service + Status -->
              <div class="event-info-header">
                @if (event()?.service) {
                  <span class="event-service-tag">
                    @if (event()?.service?.icon) {
                      <span class="event-service-icon">{{ event()?.service?.icon }}</span>
                    }
                    {{ event()?.service?.name }}
                  </span>
                }
                <app-status-badge [status]="event()?.status || 'UPCOMING'"></app-status-badge>
              </div>

              <h1 class="event-title">{{ event()?.title }}</h1>

              <!-- Meta: venue + date -->
              <div class="event-meta">
                <div class="event-meta-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  {{ event()?.venue }}
                </div>
                <div class="event-meta-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 6v6l4 2"/>
                  </svg>
                  {{ event()?.eventDate | date: 'fullDate' }}
                </div>
                @if (event()?.isFeatured) {
                  <div class="event-meta-item event-meta-featured">★ Featured Event</div>
                }
              </div>

              <!-- Description -->
              @if (event()?.description) {
                <div class="event-desc">
                  <p>{{ event()?.description }}</p>
                </div>
              }

              <!-- Service description -->
              @if (event()?.service?.description) {
                <div class="event-service-desc">
                  <p><strong>{{ event()?.service?.name }}</strong>: {{ event()?.service?.description }}</p>
                </div>
              }

              <!-- Ticket Classes -->
              @if (event()?.ticketClasses?.length) {
                <div class="event-classes">
                  <h3 class="event-classes-title">Ticket Classes</h3>
                  <div class="event-class-list">
                    @for (cls of event()?.ticketClasses; track cls.id) {
                      <div class="event-class-card">

                        <!-- Image -->
                        @if (cls.image) {
                          <div class="event-class-image">
                            <img [src]="cls.image" [alt]="cls.name">
                          </div>
                        }

                        <div class="event-class-body">
                          <div class="event-class-header">
                            <div>
                              <h4 class="event-class-name">{{ cls.name }}</h4>
                              @if (cls.location) {
                                <span class="event-class-location">{{ cls.location }}</span>
                              }
                              @if (cls.description) {
                                <p class="event-class-desc">{{ cls.description }}</p>
                              }
                            </div>
                            <span class="event-class-price">Rp {{ cls.price | number }}</span>
                          </div>

                          <!-- Benefits -->
                          @if (cls.benefits?.length) {
                            <div class="event-class-benefits">
                              <h5 class="event-class-benefits-title">What's included</h5>
                              <ul class="event-benefits-list">
                                @for (b of cls.benefits; track $index) {
                                  <li>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                      <path d="M20 6L9 17l-5-5"/>
                                    </svg>
                                    {{ b }}
                                  </li>
                                }
                              </ul>
                            </div>
                          }

                          <!-- Capacity -->
                          @if (cls.capacity) {
                            <div class="event-class-capacity">
                              <div class="event-capacity-bar">
                                <div
                                  class="event-capacity-fill"
                                  [ngStyle]="{'width': capacityPercent(cls) + '%'}"
                                ></div>
                              </div>
                              <span class="event-capacity-text">
                                {{ cls.capacity - cls.soldCount }} of {{ cls.capacity }} remaining
                              </span>
                            </div>
                          }

                          <!-- Purchase -->
                          @if (cls.capacity && cls.soldCount >= cls.capacity) {
                            <div class="event-class-soldout">Sold out</div>
                          } @else {
                            <div class="event-class-buy">
                              <div class="event-qty">
                                <button
                                  class="event-qty-btn"
                                  (click)="decrement(cls.id)"
                                  [disabled]="qtyMap().get(cls.id) ?? 1 <= 1"
                                >
                                  −
                                </button>
                                <span class="event-qty-val">{{ qtyMap().get(cls.id) ?? 1 }}</span>
                                <button
                                  class="event-qty-btn"
                                  (click)="increment(cls.id, cls)"
                                  [disabled]="qtyMap().get(cls.id) ?? 1 >= 10"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                class="event-buy-btn"
                                [disabled]="buying()"
                                (click)="buy(cls)"
                              >
                                @if (buying() && buyClassId() === cls.id) {
                                  <span class="events-spinner events-spinner--sm"></span> Buying...
                                } @else {
                                  Buy — Rp {{ ((cls.price) * (qtyMap().get(cls.id) ?? 1)) | number }}
                                }
                              </button>
                            </div>
                          }
                        </div>

                        @if (purchaseResponse() && purchaseResponse()?.classId === cls.id) {
                          <div class="event-purchase-success">
                            <p><strong>Tickets purchased!</strong></p>
                            @for (t of purchaseResponse()?.tickets; track t.id) {
                              <code class="event-ticket-code">{{ t.code }}</code>
                            }
                            @if (purchaseResponse()?.snapUrl) {
                              <a
                                [href]="purchaseResponse()?.snapUrl"
                                target="_blank"
                                class="event-pay-btn"
                              >
                                Go to Payment Page →
                              </a>
                            }
                          </div>
                        }
                      </div>
                    }
                  </div>
                </div>
              }

            </div>
          </div>
        </div>
      }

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
export class EventDetailComponent implements OnInit, OnDestroy {
  event = signal<Event | null>(null);
  loading = signal(true);
  buying = signal(false);
  buyClassId = signal<number | null>(null);
  purchaseResponse = signal<(TicketPurchaseResponse & { classId?: number }) | null>(null);
  qtyMap = signal<Map<number, number>>(new Map());

  private route = inject(ActivatedRoute);
  private eventService = inject(EventService);
  private ticketService = inject(TicketService);
  private subs: Subscription[] = [];

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') || '';
    document.title = 'Event — RVN Ticket';
    this.subs.push(
      this.eventService.getBySlug(slug).subscribe({
        next: (e: Event) => {
          this.event.set(e);
          this.loading.set(false);
          document.title = `${e.title} — RVN Ticket`;
          const map = new Map<number, number>();
          (e.ticketClasses || []).forEach((cls) => map.set(cls.id, 1));
          this.qtyMap.set(map);
        },
        error: () => this.loading.set(false),
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
  }

  increment(classId: number, cls?: EventClass): void {
    this.qtyMap.update((map) => {
      const newMap = new Map(map);
      const current = newMap.get(classId) || 1;
      newMap.set(classId, Math.min(10, current + 1));
      return newMap;
    });
  }

  decrement(classId: number): void {
    this.qtyMap.update((map) => {
      const newMap = new Map(map);
      const current = newMap.get(classId) || 1;
      newMap.set(classId, Math.max(1, current - 1));
      return newMap;
    });
  }

  capacityPercent(cls: EventClass): number {
    if (!cls.capacity || cls.capacity === 0) return 0;
    return Math.min(100, Math.round((cls.soldCount / cls.capacity) * 100));
  }

  buy(cls: EventClass): void {
    const quantity = this.qtyMap().get(cls.id) || 1;
    if (quantity < 1) return;
    this.buying.set(true);
    this.buyClassId.set(cls.id);
    this.purchaseResponse.set(null);

    this.ticketService.purchase({ eventClassId: cls.id, quantity }).subscribe({
      next: (res: TicketPurchaseResponse) => {
        this.purchaseResponse.set({ ...res, classId: cls.id });
        this.buying.set(false);
        this.buyClassId.set(null);
      },
      error: () => {
        this.buying.set(false);
        this.buyClassId.set(null);
      },
    });
  }
}
