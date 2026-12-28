import { Component, OnInit, inject, ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../core/services/event.service';
import { Event as EventModel, EventGalleryItem } from '../../core/models/event.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { ModalShellComponent } from '../../shared/components/modal-shell.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { SpinnerComponent } from '../../shared/components/spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

interface GalleryForm {
  id?: number;
  eventId: number;
  caption: string;
  sortOrder: number;
  url: string;
  file: File | null;
}

@Component({
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [
    CommonModule,
    FormsModule,
    PageHeaderComponent,
    ModalShellComponent,
    ConfirmDialogComponent,
    SpinnerComponent,
    EmptyStateComponent,
  ],
  selector: 'app-admin-gallery',
  template: `
    <app-page-header title="Gallery" subtitle="Manage event gallery photos" variant="admin">
      <button class="app-btn app-btn--primary" (click)="openCreate()">+ Add Photo</button>
    </app-page-header>

    <div class="ag-toolbar">
      <label class="ag-toolbar-label" for="ag-event">Event</label>
      <select
        id="ag-event"
        class="ag-toolbar-select"
        [ngModel]="selectedEventId"
        (ngModelChange)="onSelectEvent($event)"
      >
        <option [ngValue]="0">Select an event…</option>
        @for (ev of events; track ev.id) {
          <option [ngValue]="ev.id">{{ ev.title }} ({{ ev.status }})</option>
        }
      </select>
      @if (selectedEventId) {
        <span class="ag-count">{{ gallery.length }} photo{{ gallery.length === 1 ? '' : 's' }}</span>
      }
    </div>

    @if (loading) {
      <app-spinner text="Loading gallery…" />
    } @else if (!selectedEventId) {
      <app-empty-state variant="admin" message="Pick an event above to view and manage its gallery." />
    } @else if (gallery.length === 0) {
      <app-empty-state variant="admin" message="No photos for this event yet. Use “+ Add Photo” to upload one." />
    } @else {
      <div class="ag-grid">
        @for (item of gallery; track item.id) {
          <div class="ag-card">
            <div class="ag-card-frame">
              <img [src]="item.url" [alt]="item.caption || 'Gallery photo'" loading="lazy">
            </div>
            <div class="ag-card-body">
              <p class="ag-card-caption">{{ item.caption || '—' }}</p>
              <p class="ag-card-order">Order: {{ item.sortOrder }}</p>
            </div>
            <div class="ag-card-actions">
              <button class="app-btn app-btn--ghost" (click)="openEdit(item)">Edit</button>
              <button class="app-btn app-btn--ghost ag-btn-danger" (click)="askDelete(item)">Delete</button>
            </div>
          </div>
        }
      </div>
    }

    @if (form) {
      <app-modal-shell [title]="form.id ? 'Edit Photo' : 'Add Photo'" (close)="closeForm()">
        <ng-container [modalBody]>
          <form class="form-grid" (ngSubmit)="save()">
            @if (!form.id) {
              <div class="form-field form-field--full">
                <label for="ag-event-select">Event *</label>
                <select id="ag-event-select" name="eventId" [(ngModel)]="form.eventId" required>
                  <option [ngValue]="0">Select an event…</option>
                  @for (ev of events; track ev.id) {
                    <option [ngValue]="ev.id">{{ ev.title }} ({{ ev.status }})</option>
                  }
                </select>
              </div>
            }
            <div class="form-field form-field--full">
              <label for="ag-file">Photo</label>
              @if (previewUrl()) {
                <div class="cover-preview">
                  <img [src]="previewUrl()" alt="Gallery preview">
                  <button type="button" class="cover-remove" (click)="removeFile()">✕</button>
                </div>
              }
              <label class="cover-upload-label">
                <span>{{ form.file ? form.file.name : (form.id ? 'Replace photo (optional)' : 'Choose photo') }}</span>
                <input id="ag-file" type="file" name="image" accept="image/*" (change)="onFileSelected($event)">
              </label>
            </div>
            <div class="form-field form-field--full">
              <label for="ag-caption">Caption</label>
              <input id="ag-caption" type="text" name="caption" [(ngModel)]="form.caption" maxlength="200" placeholder="Optional caption">
            </div>
            <div class="form-field">
              <label for="ag-order">Sort Order</label>
              <input id="ag-order" type="number" name="sortOrder" [(ngModel)]="form.sortOrder">
            </div>
          </form>
        </ng-container>
        <ng-container [modalFooter]>
          <button class="app-btn app-btn--ghost" (click)="closeForm()">Cancel</button>
          <button class="app-btn app-btn--primary" [disabled]="!canSave() || saving" (click)="save()">
            {{ saving ? 'Saving…' : (form.id ? 'Save Changes' : 'Add Photo') }}
          </button>
        </ng-container>
      </app-modal-shell>
    }

    @if (pendingDelete) {
      <app-confirm-dialog
        [message]="'Delete this photo?'"
        [detail]="'This removes the photo from the event gallery. This cannot be undone.'"
        [actionLabel]="'Delete'"
        (confirmed)="doDelete()"
        (cancelled)="pendingDelete = null"
      />
    }
  `,
  styles: `
    .ag-toolbar {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      margin-bottom: 1.25rem;
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: 4px;
    }

    .ag-toolbar-label {
      font-size: 0.6875rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--ink-muted);
      flex-shrink: 0;
    }

    .ag-toolbar-select {
      flex: 1 1 12rem;
      min-width: 0;
      max-width: 24rem;
      padding: 0.4375rem 0.75rem;
      border: 1px solid var(--border);
      border-radius: 2px;
      font-size: 0.8125rem;
      font-family: var(--font-body);
      color: var(--ink);
      background: var(--white);
      cursor: pointer;
      text-overflow: ellipsis;
    }

    .ag-count {
      font-size: 0.75rem;
      color: var(--ink-muted);
      white-space: nowrap;
    }

    @media (max-width: 640px) {
      .ag-toolbar {
        padding: 0.625rem 0.75rem;
      }

      .ag-toolbar-select {
        flex-basis: 100%;
        max-width: none;
      }
    }

    .ag-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
      gap: 1rem;
    }

    .ag-card {
      display: flex;
      flex-direction: column;
      border: 1px solid var(--border);
      border-radius: 4px;
      background: var(--white);
      overflow: hidden;
    }

    .ag-card-frame {
      aspect-ratio: 4 / 3;
      background: var(--bg-alt);
      overflow: hidden;
    }

    .ag-card-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .ag-card-body {
      padding: 0.625rem 0.75rem 0.25rem;
      flex: 1;
    }

    .ag-card-caption {
      font-size: 0.8125rem;
      color: var(--ink);
      margin-bottom: 0.125rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ag-card-order {
      font-size: 0.6875rem;
      color: var(--ink-muted);
    }

    .ag-card-actions {
      display: flex;
      gap: 0.375rem;
      padding: 0.625rem 0.75rem 0.75rem;
    }

    .ag-btn-danger {
      color: #b42318;
    }
  `,
})
export class AdminGalleryComponent implements OnInit {
  events: EventModel[] = [];
  gallery: EventGalleryItem[] = [];
  selectedEventId = 0;
  loading = false;
  saving = false;

  form: GalleryForm | null = null;
  pendingDelete: EventGalleryItem | null = null;
  private localPreview: string | null = null;

  private eventService = inject(EventService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.eventService.adminList(1, 100).subscribe({
      next: (res) => {
        this.events = res?.data?.events || [];
        this.cdr.detectChanges();
      },
      error: () => this.cdr.detectChanges(),
    });
  }

  onSelectEvent(eventId: number): void {
    this.selectedEventId = eventId;
    this.gallery = [];
    if (!eventId) return;
    this.loadGallery(eventId);
  }

  private loadGallery(eventId: number): void {
    this.loading = true;
    this.eventService.getGallery(eventId).subscribe({
      next: (items) => {
        this.gallery = items;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  openCreate(): void {
    this.localPreview = null;
    this.form = { eventId: this.selectedEventId || 0, caption: '', sortOrder: 0, url: '', file: null };
  }

  openEdit(item: EventGalleryItem): void {
    this.localPreview = null;
    this.form = {
      id: item.id,
      eventId: this.selectedEventId,
      caption: item.caption || '',
      sortOrder: item.sortOrder,
      url: item.url,
      file: null,
    };
  }

  closeForm(): void {
    this.form = null;
    this.localPreview = null;
  }

  onFileSelected(ev: any): void {
    const file = (ev.target as HTMLInputElement).files?.[0] || null;
    if (!this.form) return;
    this.form.file = file;
    this.localPreview = null;
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.localPreview = reader.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  removeFile(): void {
    if (this.form) this.form.file = null;
    this.localPreview = null;
  }

  previewUrl(): string {
    return this.localPreview || (this.form?.url ?? '');
  }

  canSave(): boolean {
    if (!this.form) return false;
    if (this.form.id) return true;
    return !!this.form.file && !!this.form.eventId;
  }

  save(): void {
    if (!this.form || !this.canSave() || this.saving) return;
    this.saving = true;

    const payload = {
      image: this.form.file || undefined,
      caption: this.form.caption,
      sortOrder: Number(this.form.sortOrder) || 0,
    };

    const targetEventId = this.form.eventId;
    const op = this.form.id
      ? this.eventService.adminUpdateGallery(this.form.id, payload)
      : this.eventService.adminCreateGallery(targetEventId, payload);

    op.subscribe({
      next: () => {
        this.saving = false;
        this.closeForm();
        if (this.selectedEventId !== targetEventId) {
          this.selectedEventId = targetEventId;
        }
        this.loadGallery(targetEventId);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[AdminGallery] save error:', err);
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  askDelete(item: EventGalleryItem): void {
    this.pendingDelete = item;
  }

  doDelete(): void {
    if (!this.pendingDelete) return;
    const id = this.pendingDelete.id;
    this.pendingDelete = null;
    this.eventService.adminDeleteGallery(id).subscribe({
      next: () => {
        this.gallery = this.gallery.filter((g) => g.id !== id);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[AdminGallery] delete error:', err);
        this.cdr.detectChanges();
      },
    });
  }
}
