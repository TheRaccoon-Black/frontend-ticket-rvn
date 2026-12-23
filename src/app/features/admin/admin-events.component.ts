import { Component, OnInit, inject, ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EventService } from '../../core/services/event.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { FilterTabsComponent } from '../../shared/components/filter-tabs.component';
import { ModalShellComponent } from '../../shared/components/modal-shell.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { SpinnerComponent } from '../../shared/components/spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { Event, EventClass, EventClassCreate } from '../../core/models/event.model';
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
  schemas: [NO_ERRORS_SCHEMA],
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent, PaginationComponent, PageHeaderComponent, FilterTabsComponent, ModalShellComponent, ConfirmDialogComponent, SpinnerComponent, EmptyStateComponent],
  selector: 'app-admin-events',
  template: `
        <app-page-header title="Events" subtitle="Manage all events, ticket classes, and configurations" variant="admin">
          <button class="app-btn app-btn--primary" (click)="openCreate()">+ New Event</button>
        </app-page-header>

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
          <app-filter-tabs
            [tabs]="filterTabs.map((t) => ({ label: t.label, value: t.value }))"
            [active]="filterStatus"
            (selected)="changeFilter($event)" />
        </div>

        <!-- Events table -->
        @if (loading) {
          <app-spinner />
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
                              <div style="padding:1.5rem 0"><app-spinner /></div>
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

    <!-- Create/Edit Event Modal -->
    @if (eventForm) {
      <app-modal-shell
        [title]="eventForm.id ? 'Edit Event' : 'New Event'"
        (close)="closeEventForm()">
        <ng-container [modalBody]>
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
        </ng-container>
        <ng-container [modalFooter]>
          <button class="app-btn app-btn--ghost" (click)="closeEventForm()">Cancel</button>
          <button class="app-btn app-btn--primary" [disabled]="!f.valid || saving" (click)="saveEvent()">
            {{ saving ? 'Saving…' : (eventForm.id ? 'Save Changes' : 'Create Event') }}
          </button>
        </ng-container>
      </app-modal-shell>
    }

    <!-- Create/Edit Class Modal -->
    @if (classForm) {
      <app-modal-shell
        [title]="classForm.id ? 'Edit Ticket Class' : 'Add Ticket Class'"
        (close)="closeClassForm()">
        <ng-container [modalBody]>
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
        </ng-container>
        <ng-container [modalFooter]>
          <button class="app-btn app-btn--ghost" (click)="closeClassForm()">Cancel</button>
          <button class="app-btn app-btn--primary" [disabled]="!cf.valid || saving" (click)="saveClass()">
            {{ saving ? 'Saving…' : (classForm.id ? 'Save Changes' : 'Add Class') }}
          </button>
        </ng-container>
      </app-modal-shell>
    }

    <!-- Confirm dialog -->
    @if (confirmMsg) {
      <app-confirm-dialog [message]="confirmMsg" (confirm)="onConfirm()" (cancel)="onCancelConfirm()" />
    }

  `,
})
export class AdminEventsComponent implements OnInit {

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

  // Confirm dialog
  confirmMsg = '';
  private confirmAction: (() => void) | null = null;

  private eventService = inject(EventService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadPage(1);
  }

  onConfirm(): void {
    this.confirmMsg = '';
    this.cdr.detectChanges();
    const action = this.confirmAction;
    this.confirmAction = null;
    if (action) action();
  }

  onCancelConfirm(): void {
    this.confirmMsg = '';
    this.confirmAction = null;
    this.cdr.detectChanges();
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

  changeFilter(status: string | number | null): void {
    this.filterStatus = (status ?? '') as string;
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
    this.confirmMsg = `Delete "${ev.title}"? This will also remove its ticket classes.`;
    this.confirmAction = () => {
      this.eventService.adminDelete(ev.id).subscribe({
        next: () => {
          this.expandedEventId = null;
          this.loadPage(this.page);
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('[AdminEvents] delete event:', err),
      });
    };
    this.cdr.detectChanges();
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
    this.confirmMsg = `Delete class "${cls.name}"?`;
    this.confirmAction = () => {
      this.eventService.deleteClass(cls.id).subscribe({
        next: () => {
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
    };
    this.cdr.detectChanges();
  }


  resolveImageUrl(path: string | null | undefined): string {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return environment.uploadBaseUrl + path;
  }

}
