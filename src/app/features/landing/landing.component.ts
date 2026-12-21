import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  ChangeDetectionStrategy,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { EventService } from '../../core/services/event.service';
import { CompanyService, Company, Service } from '../../core/services/company.service';
import { TestimonialService, Testimonial } from '../../core/services/testimonial.service';
import { FaqService, Faq } from '../../core/services/faq.service';
import { Event } from '../../core/models/event.model';

interface CalendarDay {
  key: string;
  date: Date;
  inMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  events: Event[];
}

interface CalendarWeek {
  key: string;
  days: CalendarDay[];
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="landing-page">

      <!-- NAV -->
      <nav class="nav">
        <a routerLink="/" class="nav-brand">
          <span class="nav-brand-mark">R</span>
          RVN<span class="nav-brand-thin">·TICKET</span>
        </a>
        <div class="nav-links">
          <a routerLink="/events" class="nav-link">Events</a>
          <a routerLink="/login" class="nav-link">Sign In</a>
          <a routerLink="/register" class="nav-link nav-cta">Register</a>
        </div>
      </nav>

      <!-- HERO -->
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-text">
            <p class="hero-eyebrow">Event Organizer &amp; Digital Ticketing</p>
            <h1 class="hero-title">
              @if (company()?.name) { {{ company()?.name }} } @else { Your Events. <br> One Platform. }
            </h1>
            <p class="hero-sub">
              @if (company()?.about) { {{ company()?.about }} } @else { Manage, sell, and track event tickets — all in one place. }
            </p>
            <div class="hero-actions">
              <a routerLink="/register" class="btn btn-primary">Get Started</a>
              <a routerLink="/events" class="btn btn-ghost">Browse Events</a>
            </div>
          </div>
          <div class="hero-stat">
            <div class="stat-item">
              <span class="stat-num">{{ events().length }}</span>
              <span class="stat-label">Upcoming Events</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">{{ services().length }}</span>
              <span class="stat-label">Services</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">{{ testimonials().length }}</span>
              <span class="stat-label">Testimonials</span>
            </div>
          </div>
        </div>
      </section>

      <!-- CALENDAR -->
      <section class="section">
        <div class="section-header">
          <h2 class="section-title">Event Calendar</h2>
          <div class="calendar-nav">
            <button class="cal-btn" (click)="prevMonth()">&#8249;</button>
            <span class="cal-month">{{ monthLabel() }}</span>
            <button class="cal-btn" (click)="nextMonth()">&#8250;</button>
          </div>
        </div>

        <div class="calendar-wrap">
          <div class="calendar-grid">
            @for (d of dayNames; track d) {
              <div class="cal-dow">{{ d }}</div>
            }

            @for (week of calendarWeeks(); track week.key) {
              @for (day of week.days; track day.key) {
                <button
                  class="cal-cell"
                  [class.cal-cell--outside]="!day.inMonth"
                  [class.cal-cell--today]="day.isToday"
                  [class.cal-cell--selected]="day.isSelected"
                  [class.cal-cell--has-events]="day.events.length > 0"
                  (click)="selectDay(day)"
                >
                  <span class="cal-day-num">{{ day.date.getDate() }}</span>
                  @if (day.events.length > 0) {
                    <div class="cal-dots">
                      @for (_ of day.events; track $index) {
                        <span class="cal-dot"></span>
                      }
                    </div>
                  }
                </button>
              }
            }
          </div>

          @if (selectedDay()) {
            @if (selectedDay()?.events.length) {
              <div class="cal-panel">
                <h3 class="cal-panel-title">{{ selectedDayLabel() }}</h3>
                <div class="cal-panel-events">
                  @for (ev of selectedDay()?.events; track ev.id) {
                    <a [routerLink]="['/events', ev.slug]" class="panel-event">
                      <div class="panel-event-head">
                        <h4 class="panel-event-title">{{ ev.title }}</h4>
                        @if (ev.ticketClasses?.length) {
                          <span class="panel-event-price">Rp {{ ev.ticketClasses[0].price | number }}</span>
                        }
                      </div>
                      <p class="panel-event-meta">{{ ev.venue }} · {{ ev.eventDate | date: 'medium' }}</p>
                      <p class="panel-event-desc">{{ ev.description }}</p>
                    </a>
                  }
                </div>
              </div>
            } @else {
              <div class="cal-panel cal-panel--empty">
                <p>No events scheduled for this day.</p>
              </div>
            }
          }
        </div>
      </section>

      <!-- SERVICES -->
      @if (services().length) {
        <section class="section section-alt">
          <h2 class="section-title">Our Services</h2>
          <div class="services-grid">
            @for (svc of services(); track svc.id) {
              <div class="service-card">
                <div class="service-icon">{{ svc.name.charAt(0) }}</div>
                <h3 class="service-name">{{ svc.name }}</h3>
                @if (svc.description) {
                  <p class="service-desc">{{ svc.description }}</p>
                }
              </div>
            }
          </div>
        </section>
      }

      <!-- TESTIMONIALS -->
      @if (testimonials().length) {
        <section class="section">
          <h2 class="section-title">What People Say</h2>
          <div class="testimonials-grid">
            @for (t of testimonials(); track t.id) {
              <div class="testimonial-card">
                <div class="testimonial-stars">
                  @for (s of starArray(t.rating); track $index) {
                    <span class="star">{{ s }}</span>
                  }
                </div>
                <p class="testimonial-content">"{{ t.content }}"</p>
                <div class="testimonial-footer">
                  @if (t.avatar) {
                    <img [src]="t.avatar" [alt]="t.name" class="testimonial-avatar">
                  } @else {
                    <div class="testimonial-avatar testimonial-avatar--initials">{{ t.name.charAt(0) }}</div>
                  }
                  <div>
                    <p class="testimonial-name">{{ t.name }}</p>
                    @if (t.role) {
                      <p class="testimonial-role">{{ t.role }}</p>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        </section>
      }

      <!-- FAQ -->
      @if (faqs().length) {
        <section class="section section-alt">
          <h2 class="section-title">Frequently Asked</h2>
          <div class="faq-list">
            @for (faq of faqs(); track faq.id) {
              <div class="faq-item">
                <button class="faq-q" (click)="toggleFaq(faq.id)" [class.faq-q--open]="openFaqId() === faq.id">
                  <span>{{ faq.question }}</span>
                  <span class="faq-chevron" [class.faq-chevron--open]="openFaqId() === faq.id">+</span>
                </button>
                <div class="faq-a" [class.faq-a--open]="openFaqId() === faq.id">
                  <p>{{ faq.answer }}</p>
                </div>
              </div>
            }
          </div>
        </section>
      }

      <!-- FOOTER -->
      <section class="footer">
        <div class="footer-inner">
          <div class="footer-brand">
            <span class="nav-brand-mark">R</span>
            <p>
              @if (company()?.tagline) { {{ company()?.tagline }} } @else { Event Organizer &amp; Digital Ticketing }
            </p>
          </div>
          <div class="footer-col">
            <h4>Contact</h4>
            @if (company()?.email) { <p>{{ company()?.email }}</p> }
            @if (company()?.phone) { <p>{{ company()?.phone }}</p> }
            @if (company()?.address) { <p>{{ company()?.address }}</p> }
          </div>
          <div class="footer-col">
            <h4>Navigate</h4>
            <a routerLink="/">Home</a>
            <a routerLink="/events">Events</a>
            <a routerLink="/login">Sign In</a>
            <a routerLink="/register">Register</a>
          </div>
          <div class="footer-col">
            <h4>Company</h4>
            @if (company()?.name) { <p>{{ company()?.name }}</p> }
            @if (company()?.website) { <a [href]="company()?.website" target="_blank" rel="noopener">{{ company()?.website }}</a> }
          </div>
        </div>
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
      color: var(--ink);
      background: var(--bg);
    }
  `,
})
export class LandingComponent implements OnInit, OnDestroy {
  company = signal<Company | null>(null);
  services = signal<Service[]>([]);
  events = signal<Event[]>([]);
  testimonials = signal<Testimonial[]>([]);
  faqs = signal<Faq[]>([]);

  calendarWeeks = signal<CalendarWeek[]>([]);
  selectedDay = signal<CalendarDay | null>(null);
  openFaqId = signal<number | null>(null);

  private viewYear: number;
  private viewMonth: number;
  private dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  private subs: Subscription[] = [];

  private eventService = inject(EventService);
  private companyService = inject(CompanyService);
  private testimonialService = inject(TestimonialService);
  private faqService = inject(FaqService);

  constructor() {
    const now = new Date();
    this.viewYear = now.getFullYear();
    this.viewMonth = now.getMonth();
  }

  ngOnInit(): void {
    this.subs.push(
      this.companyService.get().subscribe((res) => {
        if (res.company) this.company.set(res.company);
      }),
      this.eventService.list({ status: 'UPCOMING' }).subscribe((events) => {
        this.events.set(events);
        this.buildCalendar(events);
      }),
      this.testimonialService.list(true).subscribe((testimonials) => {
        this.testimonials.set(testimonials);
      }),
      this.faqService.list().subscribe((faqs) => {
        this.faqs.set(faqs);
      }),
      this.companyService.listServices().subscribe((services) => {
        this.services.set(services);
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
  }

  toggleFaq(id: number): void {
    this.openFaqId.update((cur) => (cur === id ? null : id));
  }

  prevMonth(): void {
    this.viewMonth--;
    if (this.viewMonth < 0) { this.viewMonth = 11; this.viewYear--; }
    this.buildCalendar(this.events());
  }

  nextMonth(): void {
    this.viewMonth++;
    if (this.viewMonth > 11) { this.viewMonth = 0; this.viewYear++; }
    this.buildCalendar(this.events());
  }

  selectDay(day: CalendarDay): void {
    this.selectedDay.set(day);
  }

  monthLabel(): string {
    const d = new Date(this.viewYear, this.viewMonth, 1);
    return d.toLocaleDateString('en', { month: 'long', year: 'numeric' });
  }

  selectedDayLabel(): string {
    const day = this.selectedDay();
    if (!day) return '';
    return day.date.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });
  }

  starArray(n: number): string[] {
    return Array.from({ length: 5 }, (_, i) => (i < n ? '★' : '☆'));
  }

  private buildCalendar(events: Event[]): void {
    const firstOfMonth = new Date(this.viewYear, this.viewMonth, 1);
    const startDay = firstOfMonth.getDay();
    const firstCell = new Date(this.viewYear, this.viewMonth, 1 - startDay);

    const eventByDate = new Map<string, Event[]>();
    events.forEach((ev) => {
      const d = new Date(ev.eventDate);
      const key = this.dateKey(d);
      if (!eventByDate.has(key)) eventByDate.set(key, []);
      eventByDate.get(key)!.push(ev);
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = this.dateKey(today);

    const weeks: CalendarWeek[] = [];
    for (let w = 0; w < 6; w++) {
      const days: CalendarDay[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(firstCell);
        date.setDate(firstCell.getDate() + w * 7 + d);
        const key = this.dateKey(date);
        const inMonth = date.getMonth() === this.viewMonth;
        const isToday = key === todayKey;
        const dayEvents = inMonth ? eventByDate.get(key) || [] : [];
        days.push({
          key,
          date,
          inMonth,
          isToday,
          isSelected: this.selectedDay()?.date.toDateString() === date.toDateString(),
          events: dayEvents,
        });
      }
      weeks.push({ key: `w-${w}`, days });
      if (w >= 4 && !days[6].inMonth) break;
    }
    this.calendarWeeks.set(weeks);
  }

  private dateKey(d: Date): string {
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }
}
