import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventService } from '../../core/services/event.service';
import { TicketService } from '../../core/services/ticket.service';
import { Event, EventClass } from '../../core/models/event.model';
import { TicketPurchaseResponse } from '../../core/models/ticket.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent],
  selector: 'app-event-detail',
  template: `
    <div class="container py-4">
      @if (loading) {
        <div class="text-center py-5"><div class="spinner-border"></div></div>
      } @else if (!event) {
        <div class="alert alert-danger">Event not found.</div>
        <a routerLink="/" class="btn btn-primary">Back to Home</a>
      } @else {
        <div class="row g-4">
          <div class="col-lg-8">
            <div class="card shadow-sm mb-4">
              @if (event.coverImage) {
                <img [src]="event.coverImage" [alt]="event.title" class="card-img-top" style="max-height: 400px; object-fit: cover;">
              }
              <div class="card-body p-4">
                <div class="d-flex justify-content-between align-items-start mb-3">
                  <h2 class="mb-0">{{ event.title }}</h2>
                  <app-status-badge [status]="event.status"></app-status-badge>
                </div>
                <p class="text-muted">
                  <i class="bi bi-geo-alt"></i> {{ event.venue }}
                  · <i class="bi bi-calendar"></i> {{ event.eventDate | date: 'fullDate' }}
                </p>
                <p class="mt-3">{{ event.description }}</p>
              </div>
            </div>
          </div>

          <div class="col-lg-4">
            <h4 class="mb-3">Ticket Classes</h4>
            @for (cls of event.ticketClasses; track cls.id) {
              <div class="card shadow-sm mb-3">
                <div class="card-body p-3">
                  <div class="d-flex justify-content-between align-items-start">
                    <div>
                      <h5 class="mb-1">{{ cls.name }}</h5>
                      @if (cls.description) {
                        <p class="text-muted small mb-1">{{ cls.description }}</p>
                      }
                      @if (cls.capacity) {
                        <p class="text-muted small mb-0">{{ cls.capacity - cls.soldCount }} remaining</p>
                      }
                    </div>
                    <span class="fw-bold text-primary">Rp {{ cls.price | number }}</span>
                  </div>

                  <div class="d-flex align-items-center mt-3 gap-2">
                    <input type="number" [ngModel]="qty[cls.id] ?? 1" (ngModelChange)="setQty(cls.id, $event)"
                           class="form-control form-control-sm" style="width:70px" min="1" [max]="(cls.capacity ? cls.capacity - cls.soldCount : 10)">
                    <button class="btn btn-sm btn-primary flex-grow-1"
                            [disabled]="buying || qty[cls.id] < 1 || (cls.capacity && cls.soldCount >= cls.capacity)"
                            (click)="buy(cls)">
                      @if (buying && buyClassId === cls.id) { Buying... } @else { Buy }
                    </button>
                  </div>
                </div>
              </div>
            }

            @if (purchaseResponse) {
              <div class="alert alert-success" role="alert">
                <strong>Tickets purchased!</strong>
                <p class="mb-2">
                  @for (t of purchaseResponse.tickets; track t.id) {
                    <code>{{ t.code }}</code>
                  }
                </p>
                @if (purchaseResponse.snapUrl) {
                  <a [href]="purchaseResponse.snapUrl" target="_blank" class="btn btn-warning btn-sm w-100">
                    Go to Payment Page
                  </a>
                } @else if (purchaseResponse.payment) {
                  <p class="small text-muted mb-0">Payment link will appear after processing.</p>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class EventDetailComponent implements OnInit {
  event: Event | null = null;
  loading = true;
  buying = false;
  buyClassId: number | null = null;
  purchaseResponse: TicketPurchaseResponse | null = null;
  qty: Record<number, number> = {};

  private route = inject(ActivatedRoute);
  private eventService = inject(EventService);
  private ticketService = inject(TicketService);

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') || '';
    this.eventService.getBySlug(slug).subscribe({
      next: (e) => {
        this.event = e;
        this.loading = false;
        e.ticketClasses.forEach(cls => this.qty[cls.id] = 1);
      },
      error: () => (this.loading = false),
    });
  }

  setQty(classId: number, val: number): void {
    this.qty[classId] = Math.max(1, Math.min(10, val));
  }

  buy(cls: EventClass): void {
    const quantity = this.qty[cls.id] || 1;
    if (quantity < 1) return;
    this.buying = true;
    this.buyClassId = cls.id;
    this.purchaseResponse = null;

    this.ticketService.purchase({ eventClassId: cls.id, quantity }).subscribe({
      next: (res) => {
        this.purchaseResponse = res;
        this.buying = false;
        this.buyClassId = null;
      },
      error: () => {
        this.buying = false;
        this.buyClassId = null;
      },
    });
  }
}
