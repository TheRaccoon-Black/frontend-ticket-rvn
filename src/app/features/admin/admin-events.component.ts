import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { EventService } from '../../core/services/event.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { Event, EventClass, EventClassCreate } from '../../core/models/event.model';
import { User } from '../../core/models/user.model';
import { environment } from '../../../environments/environment';

interface EventForm {
  id?: number;
  title: string;
  description: string;
  coverImage: string;
  coverFile: File | null;
  venue: string;
  eventDate: string;
  status: string;
  isFeatured: boolean;
  serviceId: number | null;
}

interface ClassForm {
  id?: number;
  eventId: number;
  name: string;
  description: string;
  location: string;
  benefits: string[];
  price: number;
  capacity: number | null;
  image: string;
  soldCount?: number;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, StatusBadgeComponent, PaginationComponent],
  selector: 'app-admin-events',
  template: `
    <div class="admin-page">

      <!-- Sidebar -->
      <aside class="admin-sidebar">
        <div class="admin-sidebar-header">
          <div class="admin-sidebar-logo">R</div>
          <div class="admin-sidebar-brand">RVN<span style="font-weight:300;opacity:0.55">·TICKET</span></div>
        </div>
        <nav class="admin-sidebar-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}"><span class="nav-icon">▦</span> Dashboard</a>
          <a routerLink="/admin/events" routerLinkActive="active"><span class="nav-icon">▣</span> Events</a>
          <a routerLink="/admin/tickets" routerLinkActive="active"><span class="nav-icon">▤</span> Tickets</a>
          <a routerLink="/admin/users" routerLinkActive="active"><span class="nav-icon">◉</span> Users</a>
          <a routerLink="/admin/payments" routerLinkActive="active"><span class="nav-icon">▢</span> Payments</a>
          <a routerLink="/admin/content" routerLinkActive="active"><span class="nav-icon">✎</span> Content</a>
          <a routerLink="/admin/settings" routerLinkActive="active"><span class="nav-icon">⚙</span> Settings</a>
        </nav>
        <div class="admin-sidebar-footer">
          @if (user; as u) {
            <div class="admin-sidebar-user">
              @if (u.avatar) {
                <img class="admin-sidebar-avatar" [src]="resolveUrl(u.avatar)" alt="{{ u.name }} avatar">
              } @else {
                <div class="admin-sidebar-avatar">{{ u.name?.charAt(0).toUpperCase() || 'U' }}</div>
              }
              <div>
                <div class="admin-sidebar-name">{{ u.name }}</div>
                <div class="admin-sidebar-role">{{ u.role }}</div>
              </div>
            </div>
          }
          <button class="admin-sidebar-logout" (click)="logout()">Logout</button>
        </div>
      </aside>

      <!-- Main -->
      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1 class="admin-title">Events</h1>
            <p class="admin-sub">Manage all events, ticket classes, and configurations</p>
          </div>
          <button class="app-btn app-btn--primary" (click)="openCreate()">+ New Event</button>
        </div>

        <!-- Toolbar: search + filters + perPage -->
        <div class="ev-toolbar">
          <div class="ev-toolbar-row">
            <div class="ev-toolbar-controls">
              <div class="ev-search-wrap">
                <span class="ev-search-icon">⌕</span>
                <input
                  type="text"
                  class="ev-search-input"
                  placeholder="Search title or venue…"
                  [value]="searchQuery"
                  (input)="onSearchInput($any($event.target).value)">
              </div>
              <button
                [class]="'ev-chip' + (featuredOnly ? ' ev-chip--active' : '')"
                (click)="toggleFeatured()"
                type="button">
                <span class="ev-chip-star">★</span> Featured
              </button>
              <label class="ev-perpage-label">Per page</label>
              <select class="ev-perpage-select" [ngModel]="perPage" (ngModelChange)="setPerPage($event)" type="button">
                @for (n of perPageOptions; track n) {
                  <option [ngValue]="n">{{ n }}</option>
                }
              </select>
            </div>
            <div class="ev-status-count" aria-live="polite">
              {{ meta.total }} events
            </div>
          </div>
          <div class="ev-filter-tabs">
            @for (tab of filterTabs; track tab.value) {
              <button
                [class]="'ev-filter-tab' + (filterStatus === tab.value ? ' ev-filter-tab--active' : '')"
                (click)="changeFilter(tab.value)"
                type="button">
                {{ tab.label }}
              </button>
            }
          </div>
        </div>

        <!-- Events table -->
        @if (loading) {
          <div class="app-spinner"></div>
        } @else {
          <div class="admin-panel">
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Venue</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Classes</th>
                    <th class="text-right">Featured</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (ev of events; track ev.id) {
                    <tr>
                      <td style="white-space:nowrap">
                        <div class="admin-event-thumb-row">
                          @if (ev.coverImage) {
                            <img class="admin-event-thumb" [src]="resolveImageUrl(ev.coverImage)" [alt]="ev.title">
                          } @else {
                            <div class="admin-event-thumb admin-event-thumb--empty"></div>
                          }
                          <div class="admin-event-label">
                            <span class="table-primary">{{ ev.title }}</span>
                            <span class="table-sub">{{ ev.slug }}</span>
                          </div>
                        </div>
                      </td>
                      <td class="table-sub" style="display:block">{{ ev.venue }}</td>
                      <td class="mono">{{ ev.eventDate | date: 'dd MMM yyyy' }}</td>
                      <td><app-status-badge [status]="ev.status"></app-status-badge></td>
                      <td class="text-right mono" style="text-align:right">{{ ev.ticketClasses?.length || 0 }}</td>
                      <td class="text-right" style="text-align:right">
                        @if (ev.isFeatured) { <span class="featured-star">★</span> } @else { <span style="color:var(--ink-muted)">—</span> }
                      </td>
                      <td class="text-right" style="text-align:right;white-space:nowrap">
                        <button class="admin-action-btn" (click)="openEdit(ev)" title="Edit">✎</button>
                        <button class="admin-action-btn" (click)="toggleClasses(ev)" title="Classes">▣</button>
                        <button class="admin-action-btn admin-action-btn--danger" (click)="deleteEvent(ev)" title="Delete">✕</button>
                      </td>
                    </tr>

                    <!-- Expanded classes row -->
                    @if (expandedEventId === ev.id) {
                      <tr class="admin-expanded-row">
                        <td colspan="7" style="padding:0">
                          <div class="admin-classes-panel">
                            <div class="admin-classes-header">
                              <span class="admin-classes-title">Ticket Classes — {{ ev.title }}</span>
                              <button class="admin-action-btn" (click)="openCreateClass(ev)">+ Add Class</button>
                            </div>
                            @if (classesLoading) {
                              <div class="app-spinner" style="padding:1.5rem 0"></div>
                            } @else if (currentClasses.length === 0) {
                              <p style="font-size:0.8125rem;color:var(--ink-muted);padding:1rem 1.5rem">No ticket classes for this event.</p>
                            } @else {
                              <div class="admin-classes-list">
                                @for (cls of currentClasses; track cls.id) {
                                  <div class="admin-class-card">
                                    @if (cls.image) {
                                      <img class="admin-class-thumb" [src]="resolveImageUrl(cls.image)" [alt]="cls.name">
                                    }
                                    <div class="admin-class-info">
                                      <div class="admin-class-head">
                                        <span class="admin-class-name">{{ cls.name }}</span>
                                        <app-status-badge [status]="cls.capacity && cls.soldCount >= cls.capacity ? 'EXPIRED' : 'ACTIVE'"></app-status-badge>
                                      </div>
                                      <div class="admin-class-meta">
                                        <span>Rp {{ cls.price | number }}</span>
                                        @if (cls.capacity) {
                                          <span>· {{ cls.soldCount }}/{{ cls.capacity }} sold</span>
                                        }
                                        @if (cls.location) {
                                          <span>· {{ cls.location }}</span>
                                        }
                                      </div>
                                      @if (cls.benefits?.length) {
                                        <div class="admin-class-benefits">
                                          @for (b of cls.benefits; track b) {
                                            <span class="admin-class-benefit">{{ b }}</span>
                                          }
                                        </div>
                                      }
                                    </div>
                                    <div class="admin-class-actions">
                                      <button class="admin-action-btn" (click)="openEditClass(ev, cls)" title="Edit">✎</button>
                                      <button class="admin-action-btn admin-action-btn--danger" (click)="deleteClass(cls)" title="Delete">✕</button>
                                    </div>
                                  </div>
                                }
                              </div>
                            }
                          </div>
                        </td>
                      </tr>
                    }
                  }
                  @if (events.length === 0) {
                    <tr>
                      <td colspan="7">
                        <div class="admin-empty">No events found. Create one to get started.</div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <div class="admin-table-footer">
              <app-pagination [meta]="meta" (pageChange)="loadPage($event)"></app-pagination>
            </div>
          </div>
        }
      </main>

    </div>

    <!-- Create/Edit Event Modal -->
    @if (eventForm) {
      <div class="modal-overlay" (click)="closeEventForm()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">{{ eventForm.id ? 'Edit Event' : 'New Event' }}</h3>
            <button class="modal-close" (click)="closeEventForm()">✕</button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="saveEvent()" #f="ngForm" class="form-grid">
              <div class="form-field form-field--full">
                <label for="ev-title">Title *</label>
                <input id="ev-title" type="text" name="title" [(ngModel)]="eventForm.title" required minlength="2" placeholder="Event title">
              </div>
              <div class="form-field form-field--full">
                <label for="ev-desc">Description *</label>
                <textarea id="ev-desc" name="description" [(ngModel)]="eventForm.description" required placeholder="Event description" rows="3"></textarea>
              </div>
              <div class="form-field">
                <label for="ev-venue">Venue *</label>
                <input id="ev-venue" type="text" name="venue" [(ngModel)]="eventForm.venue" required placeholder="Venue name">
              </div>
              <div class="form-field">
                <label for="ev-date">Event Date *</label>
                <input id="ev-date" type="datetime-local" name="eventDate" [(ngModel)]="eventForm.eventDate" required>
              </div>
              <div class="form-field">
                <label for="ev-status">Status</label>
                <select id="ev-status" name="status" [(ngModel)]="eventForm.status">
                  <option value="DRAFT">Draft</option>
                  <option value="UPCOMING">Upcoming</option>
                  <option value="ONGOING">Ongoing</option>
                  <option value="PAST">Past</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div class="form-field form-field--full">
                <label for="ev-cover">Cover Image</label>
                @if (computedCoverPreviewUrl || eventForm.coverFile) {
                  <div class="cover-preview">
                    @if (computedCoverPreviewUrl) {
                      <img [src]="computedCoverPreviewUrl" alt="Cover preview">
                    }
                    @if (eventForm.coverImage && !eventForm.coverFile) {
                      <span class="cover-preview-url">{{ eventForm.coverImage }}</span>
                    }
                    <button type="button" class="cover-remove" (click)="removeCover()">✕</button>
                  </div>
                } @else {
                  <p class="cover-hint">No image uploaded. Files will be sent to the server.</p>
                }
                <label class="cover-upload-label">
                  <span>Upload cover image</span>
                  <input id="ev-cover" type="file" name="coverImage" accept="image/*"
                    (change)="onCoverFileSelected($event)">
                </label>
              </div>
              <div class="form-field form-field--full">
                <label class="form-check">
                  <input type="checkbox" name="isFeatured" [(ngModel)]="eventForm.isFeatured">
                  <span>Featured event</span>
                </label>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="app-btn app-btn--ghost" (click)="closeEventForm()">Cancel</button>
            <button class="app-btn app-btn--primary" [disabled]="!f.valid || saving" (click)="saveEvent()">
              {{ saving ? 'Saving…' : (eventForm.id ? 'Save Changes' : 'Create Event') }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Create/Edit Class Modal -->
    @if (classForm) {
      <div class="modal-overlay" (click)="closeClassForm()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">{{ classForm.id ? 'Edit Ticket Class' : 'Add Ticket Class' }}</h3>
            <button class="modal-close" (click)="closeClassForm()">✕</button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="saveClass()" #cf="ngForm" class="form-grid">
              <div class="form-field form-field--full">
                <label for="cls-name">Class Name *</label>
                <input id="cls-name" type="text" name="name" [(ngModel)]="classForm.name" required minlength="2" placeholder="e.g. VIP, General, Early Bird">
              </div>
              <div class="form-field form-field--full">
                <label for="cls-desc">Description</label>
                <textarea id="cls-desc" name="description" [(ngModel)]="classForm.description" rows="2" placeholder="Optional description"></textarea>
              </div>
              <div class="form-field">
                <label for="cls-price">Price (Rp) *</label>
                <input id="cls-price" type="number" name="price" [(ngModel)]="classForm.price" min="0" required>
              </div>
              <div class="form-field">
                <label for="cls-cap">Capacity</label>
                <input id="cls-cap" type="number" name="capacity" [(ngModel)]="classForm.capacity" min="0" placeholder="Unlimited">
              </div>
              <div class="form-field form-field--full">
                <label for="cls-loc">Location</label>
                <input id="cls-loc" type="text" name="location" [(ngModel)]="classForm.location" placeholder="e.g. Main Hall, VIP Room">
              </div>
              <div class="form-field form-field--full">
                <label for="cls-benefits">Benefits <span style="color:var(--ink-muted);text-transform:none;font-size:0.625rem">(comma-separated)</span></label>
                <input id="cls-benefits" type="text" [(ngModel)]="benefitsInput" name="benefits" placeholder="Free entry, Parking included, Meet & greet">
              </div>
              <div class="form-field form-field--full">
                <label for="cls-image">Class Image</label>
                @if (computedClassImagePreviewUrl) {
                  <div class="cover-preview">
                    <img [src]="computedClassImagePreviewUrl" alt="Class image preview">
                    <button type="button" class="cover-remove" (click)="removeClassImage()">✕</button>
                  </div>
                }
                <label class="cover-upload-label">
                  <span>Upload class image</span>
                  <input id="cls-image" type="file" name="image" accept="image/*"
                    (change)="onClassImageSelected($event)">
                </label>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="app-btn app-btn--ghost" (click)="closeClassForm()">Cancel</button>
            <button class="app-btn app-btn--primary" [disabled]="!cf.valid || saving" (click)="saveClass()">
              {{ saving ? 'Saving…' : (classForm.id ? 'Save Changes' : 'Add Class') }}
            </button>
          </div>
        </div>
      </div>
    }

  `,
})
export class AdminEventsComponent implements OnInit {
  user: User | null = null;

  // List state
  events: Event[] = [];
  meta = { page: 1, perPage: 10, total: 0, totalPages: 1 };
  loading = true;
  filterStatus = '';
  searchQuery = '';
  featuredOnly = false;
  perPageOptions = [10, 20, 50];
  perPage = 10;
  private page = 1;
  private searchTimeout: any = null;

  filterTabs: Array<{ label: string; value: string }> = [
    { label: 'All', value: '' },
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Upcoming', value: 'UPCOMING' },
    { label: 'Ongoing', value: 'ONGOING' },
    { label: 'Past', value: 'PAST' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  // Expanded classes
  expandedEventId: number | null = null;
  currentClasses: EventClass[] = [];
  classesLoading = false;

  // Event form
  eventForm: EventForm | null = null;
  coverPreviewUrl: string | null = null;
  saving = false;

  // Class form
  classForm: ClassForm | null = null;
  benefitsInput = '';
  targetEvent: Event | null = null;
  classImageFile: File | null = null;
  classImagePreviewUrl: string | null = null;

  private authService = inject(AuthService);
  private eventService = inject(EventService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.loadPage(1);
  }

  loadPage(p: number): void {
    this.page = p;
    this.loading = true;
    this.cdr.detectChanges();
    this.eventService.adminList(p, this.perPage, {
      status: this.filterStatus || undefined,
      search: this.searchQuery.trim() || undefined,
      featured: this.featuredOnly || undefined,
    }).subscribe({
      next: (res: any) => {
        this.events = res?.data?.events || [];
        this.meta = res?.meta || this.meta;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('[AdminEvents] list error:', err);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  changeFilter(status: string): void {
    this.filterStatus = status;
    this.loadPage(1);
  }

  onSearchInput(val: string): void {
    this.searchQuery = val;
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadPage(1), 350);
  }

  toggleFeatured(): void {
    this.featuredOnly = !this.featuredOnly;
    this.loadPage(1);
  }

  setPerPage(n: number): void {
    this.perPage = n;
    this.loadPage(1);
  }

  // ── Event CRUD ──────────────────────────────────────────
  openCreate(): void {
    this.eventForm = {
      title: '', description: '', coverImage: '', coverFile: null,
      venue: '', eventDate: '', status: 'DRAFT', isFeatured: false, serviceId: null,
    };
    this.cdr.detectChanges();
  }

  openEdit(ev: Event): void {
    this.eventForm = {
      id: ev.id,
      title: ev.title,
      description: ev.description,
      coverImage: ev.coverImage || '',
      coverFile: null,
      venue: ev.venue,
      eventDate: ev.eventDate ? ev.eventDate.replace('Z', '').slice(0, 16) : '',
      status: ev.status,
      isFeatured: ev.isFeatured,
      serviceId: ev.serviceId,
    };
    this.cdr.detectChanges();
  }

  closeEventForm(): void {
    this.eventForm = null;
    this.coverPreviewUrl = null;
    this.cdr.detectChanges();
  }

  onCoverFileSelected(ev: any): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!this.eventForm) return;
    this.eventForm.coverFile = file || null;
    if (file) {
      const reader = new FileReader();
      reader.onload = () => { this.coverPreviewUrl = reader.result as string; this.cdr.detectChanges(); };
      reader.readAsDataURL(file);
    } else {
      this.coverPreviewUrl = this.eventForm.coverImage || null;
    }
    this.cdr.detectChanges();
  }

  removeCover(): void {
    if (!this.eventForm) return;
    this.eventForm.coverImage = '';
    this.eventForm.coverFile = null;
    this.coverPreviewUrl = null;
    this.cdr.detectChanges();
  }

  private get computedCoverPreviewUrl(): string | null {
    if (this.coverPreviewUrl) return this.coverPreviewUrl;
    if (this.eventForm?.coverImage) {
      const img = this.eventForm.coverImage;
      if (img.startsWith('http') || img.startsWith('data:')) return img;
      return environment.uploadBaseUrl + img;
    }
    return null;
  }

  saveEvent(): void {
    if (!this.eventForm) return;
    this.saving = true;

    const p: Record<string, any> = {};
    if (this.eventForm.title) p['title'] = this.eventForm.title;
    if (this.eventForm.description) p['description'] = this.eventForm.description;
    if (this.eventForm.coverImage) p['coverImage'] = this.eventForm.coverImage;
    if (this.eventForm.venue) p['venue'] = this.eventForm.venue;
    let evDate = this.eventForm.eventDate;
    if (!evDate) { this.saving = false; return; }
    evDate = evDate.length === 16 ? evDate + ':00Z' : evDate;
    p['eventDate'] = evDate;
    p['status'] = this.eventForm.status;
    p['isFeatured'] = this.eventForm.isFeatured ? 'true' : 'false';

    const hasFile = !!this.eventForm.coverFile;
    const hasId = !!this.eventForm.id;

    let op: any;
    if (hasFile && hasId) {
      op = this.eventService.adminUpdateWithFile(this.eventForm.id!, this.eventForm.coverFile!, p);
    } else if (hasFile) {
      op = this.eventService.adminCreateWithFile(this.eventForm.coverFile!, p);
    } else if (hasId) {
      op = this.eventService.adminUpdate(this.eventForm.id!, p);
    } else {
      op = this.eventService.adminCreate(p);
    }

    op.subscribe({
      next: () => {
        this.saving = false;
        this.eventForm = null;
        this.coverPreviewUrl = null;
        this.loadPage(this.page);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('[AdminEvents] save event:', err);
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  deleteEvent(ev: Event): void {
    if (!confirm(`Delete "${ev.title}"? This will also remove its ticket classes.`)) return;
    this.eventService.adminDelete(ev.id).subscribe({
      next: () => {
        this.expandedEventId = null;
        this.loadPage(this.page);
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[AdminEvents] delete event:', err),
    });
  }

  // ── Classes ─────────────────────────────────────────────
  toggleClasses(ev: Event): void {
    if (this.expandedEventId === ev.id) {
      this.expandedEventId = null;
      this.currentClasses = [];
      this.cdr.detectChanges();
      return;
    }
    this.expandedEventId = ev.id;
    this.classesLoading = true;
    this.currentClasses = ev.ticketClasses || [];
    this.cdr.detectChanges();

    this.eventService.getClasses(ev.id).subscribe({
      next: (res: any) => {
        this.currentClasses = res?.data?.classes || [];
        this.classesLoading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.classesLoading = false; this.cdr.detectChanges(); },
    });
  }

  openCreateClass(ev: Event): void {
    this.targetEvent = ev;
    this.benefitsInput = '';
    this.classForm = {
      eventId: ev.id, name: '', description: '', location: '',
      benefits: [], price: 0, capacity: null, image: '',
    };
    this.cdr.detectChanges();
  }

  openEditClass(ev: Event, cls: EventClass): void {
    this.targetEvent = ev;
    this.benefitsInput = cls.benefits?.join(', ') || '';
    this.classImageFile = null;
    this.classImagePreviewUrl = null;
    this.classForm = {
      id: cls.id, eventId: ev.id, name: cls.name,
      description: cls.description || '', location: cls.location || '',
      benefits: cls.benefits || [], price: cls.price,
      capacity: cls.capacity, image: cls.image || '',
      soldCount: cls.soldCount,
    };
    this.cdr.detectChanges();
  }

  closeClassForm(): void {
    this.classForm = null;
    this.targetEvent = null;
    this.classImageFile = null;
    this.classImagePreviewUrl = null;
    this.cdr.detectChanges();
  }

  onClassImageSelected(ev: any): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    this.classImageFile = file;
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.classImagePreviewUrl = reader.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    } else {
      this.classImagePreviewUrl = this.classForm?.image || null;
    }
    this.cdr.detectChanges();
  }

  removeClassImage(): void {
    if (!this.classForm) return;
    this.classForm.image = '';
    this.classImageFile = null;
    this.classImagePreviewUrl = null;
    this.cdr.detectChanges();
  }

  get computedClassImagePreviewUrl(): string | null {
    if (this.classImagePreviewUrl) return this.classImagePreviewUrl;
    if (this.classForm?.image) {
      const img = this.classForm.image;
      if (img.startsWith('http') || img.startsWith('data:')) return img;
      return environment.uploadBaseUrl + img;
    }
    return null;
  }

  saveClass(): void {
    if (!this.classForm || !this.targetEvent) return;
    this.saving = true;

    const benefits = this.benefitsInput
      .split(',')
      .map((b) => b.trim())
      .filter((b) => b.length > 0);

    const payload: any = {
      name: this.classForm.name,
      description: this.classForm.description || undefined,
      location: this.classForm.location || undefined,
      benefits,
      price: this.classForm.price,
      capacity: this.classForm.capacity || undefined,
      image: this.classImageFile ? undefined : (this.classForm.image || undefined),
    };

    const file = this.classImageFile || undefined;
    const op = this.classForm.id
      ? this.eventService.updateClass(this.classForm.id, payload, file)
      : this.eventService.createClass(this.targetEvent.id, { ...payload, image: file });

    const expandedId = this.expandedEventId;
    const targetEvt = this.targetEvent;

    op.subscribe({
      next: () => {
        this.saving = false;
        this.classForm = null;
        this.targetEvent = null;
        // Refresh expanded event's classes
        if (expandedId) {
          this.classesLoading = true;
          this.eventService.getClasses(expandedId).subscribe({
            next: (res: any) => {
              this.currentClasses = res?.data?.classes || [];
              this.classesLoading = false;
              this.cdr.detectChanges();
            },
            error: () => { this.classesLoading = false; this.cdr.detectChanges(); },
          });
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('[AdminEvents] save class:', err);
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  deleteClass(cls: EventClass): void {
    if (!confirm(`Delete class "${cls.name}"?`)) return;
    this.eventService.deleteClass(cls.id).subscribe({
      next: () => {
        // refresh expanded event's classes
        if (this.expandedEventId) {
          this.classesLoading = true;
          this.eventService.getClasses(this.expandedEventId).subscribe({
            next: (res: any) => {
              this.currentClasses = res?.data?.classes || [];
              this.classesLoading = false;
              this.cdr.detectChanges();
            },
            error: () => { this.classesLoading = false; this.cdr.detectChanges(); },
          });
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[AdminEvents] delete class:', err),
    });
  }

  logout(): void {
    this.authService.logout();
  }

  resolveImageUrl(path: string | null | undefined): string {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return environment.uploadBaseUrl + path;
  }

  resolveUrl(path: string | null): string {
    return this.resolveImageUrl(path);
  }
}
