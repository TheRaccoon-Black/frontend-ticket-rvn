import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { EventService } from '../../core/services/event.service';
import { Event } from '../../core/models/event.model';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  selector: 'app-landing',
  template: `
    <div class="container py-4">
      <nav class="navbar navbar-expand-lg bg-body border-bottom mb-4">
        <div class="container-fluid">
          <a routerLink="/" class="navbar-brand fw-bold">Tiket</a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="nav">
            <ul class="navbar-nav ms-auto">
              <li class="nav-item"><a class="nav-link" routerLink="/events">Events</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/login">Sign In</a></li>
              <li class="nav-item"><a class="nav-link" routerLink="/register">Register</a></li>
            </ul>
          </div>
        </div>
      </nav>

      @if (loading) {
        <div class="text-center py-5">
          <div class="spinner-border" role="status"></div>
          <p class="text-muted mt-3">Loading events...</p>
        </div>
      } @else {
        <h1 class="mb-4">Upcoming Events</h1>
        @if (events.length === 0) {
          <div class="alert alert-info">No upcoming events yet.</div>
        } @else {
          <div class="row g-4">
            @for (event of events; track event.id) {
              <div class="col-md-6 col-lg-4">
                <div class="card h-100 shadow-sm">
                  @if (event.coverImage) {
                    <img [src]="event.coverImage" [alt]="event.title" class="card-img-top" style="max-height: 200px; object-fit: cover;">
                  }
                  <div class="card-body">
                    <h5 class="card-title">{{ event.title }}</h5>
                    <p class="card-text text-muted small">
                      {{ event.venue }} · {{ event.eventDate | date: 'mediumDate' }}
                    </p>
                    <a [routerLink]="['/events', event.slug]" class="btn btn-outline-primary btn-sm">View Details</a>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
})
export class LandingComponent implements OnInit, OnDestroy {
  events: Event[] = [];
  loading = true;
  private sub: Subscription | null = null;
  private eventService = inject(EventService);

  ngOnInit(): void {
    this.sub = this.eventService.list({ status: 'UPCOMING' }).subscribe({
      next: (res) => {
        this.events = res.data?.events || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
