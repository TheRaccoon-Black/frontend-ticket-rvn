import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AdminContentService,
  Testimonial, ServiceItem, FaqItem, ContactMessage } from '../../core/services/admin-content.service';
import { User } from '../../core/models/user.model';
import { PaymentStatusColor } from '../../core/models/payment.model';
import { environment } from '../../../environments/environment';

const FAQ_CATEGORIES = ['TICKETING', 'EVENTS', 'ACCOUNTS', 'PAYMENT', 'GENERAL'] as const;

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  selector: 'app-admin-content',
  template: `
    <div class="admin-page">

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

      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1 class="admin-title">Content Management</h1>
            <p class="admin-sub">Testimonials, services, FAQ, and contact messages</p>
          </div>
        </div>

        @if (loading) {
          <div class="app-spinner"></div>
        } @else {

          <!-- Tab bar -->
          <div class="content-tabs" role="tablist">
            <button class="content-tab" [class.active]="tab==='testimonials'"
              (click)="switchTab('testimonials')" role="tab">
              Testimonials
              @if (testimonials.length) {
                <span class="content-tab-badge">{{ testimonials.length }}</span>
              }
            </button>
            <button class="content-tab" [class.active]="tab==='services'"
              (click)="switchTab('services')" role="tab">
              Services
              @if (services.length) {
                <span class="content-tab-badge">{{ services.length }}</span>
              }
            </button>
            <button class="content-tab" [class.active]="tab==='faq'"
              (click)="switchTab('faq')" role="tab">
              FAQ
              @if (faqs.length) {
                <span class="content-tab-badge">{{ faqs.length }}</span>
              }
            </button>
            <button class="content-tab" [class.active]="tab==='contact'"
              (click)="switchTab('contact')" role="tab">
                Contact
                @if (unreadCount) {
                  <span class="content-tab-badge content-tab-badge--unread">{{ unreadCount }}</span>
                }
              </button>
          </div>

          <!-- ════════════════════════════════════════════
               TESTIMONIALS
          ════════════════════════════════════════════════ -->
          @if (tab === 'testimonials') {
            <div class="content-panel">
              <div class="content-panel-actions">
                <button class="app-btn app-btn--primary" (click)="openTestimonialModal()">
                  <span aria-hidden="true">+</span> New Testimonial
                </button>
              </div>

              @if (testimonials.length === 0) {
                <div class="admin-empty">No testimonials yet.</div>
              } @else {
                <div class="testimonial-list">
                  @for (t of testimonials; track t.id) {
                    <div class="testimonial-item">
                      <div class="testimonial-avatar-wrap">
                        @if (t.avatar) {
                          <img class="testimonial-avatar" [src]="resolveUrl(t.avatar)" alt="">
                        } @else {
                          <div class="testimonial-avatar testimonial-avatar--initial">
                            {{ t.name?.charAt(0).toUpperCase() || '?' }}
                          </div>
                        }
                      </div>
                      <div class="testimonial-body">
                        <div class="testimonial-header">
                          <span class="testimonial-name">{{ t.name }}</span>
                          @if (t.role) {
                            <span class="testimonial-role">· {{ t.role }}</span>
                          }
                          @if (t.isFeatured) {
                            <span class="admin-badge admin-badge--featured">★ Featured</span>
                          }
                        </div>
                        <p class="testimonial-content">{{ t.content | slice:0:120 }}{{ t.content.length > 120 ? '…' : '' }}</p>
                        <div class="testimonial-meta">
                          <span class="testimonial-rating" [class.stars-full]="t.rating >= 5">★</span>
                          <span class="testimonial-rating-stars" [ngClass]="{'stars-full': t.rating >= 5, 'stars-mid': t.rating >= 4}">
                            {{ t.rating }}/{{ 5 }}
                          </span>
                        </div>
                      </div>
                      <div class="testimonial-actions">
                        <button class="content-item-btn" type="button" (click)="openTestimonialModal(t)">Edit</button>
                        <button class="content-item-btn content-item-btn--danger"
                          type="button"
                          [class.confirming]="confirmDelete === 'testimonials-'+t.id"
                          (click)="onTestimonialDelete(t)">
                          {{ confirmDelete === 'testimonials-'+t.id ? 'Confirm?' : 'Delete' }}
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }

          <!-- ════════════════════════════════════════════
               SERVICES
          ════════════════════════════════════════════════ -->
          @if (tab === 'services') {
            <div class="content-panel">
              <div class="content-panel-actions">
                <button class="app-btn app-btn--primary" (click)="openServiceModal()">
                  <span aria-hidden="true">+</span> New Service
                </button>
              </div>

              @if (services.length === 0) {
                <div class="admin-empty">No services registered.</div>
              } @else {
                <div class="svc-table">
                  <table class="admin-table">
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Slug</th>
                        <th>Icon</th>
                        <th class="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (s of services; track s.id) {
                        <tr>
                          <td class="table-primary" style="font-weight:600">{{ s.name }}</td>
                          <td class="table-sub mono" style="font-size:0.8125rem">{{ s.slug }}</td>
                          <td>
                            @if (s.icon) {
                              <img class="svc-table-icon" [src]="resolveUrl(s.icon)" alt="">
                            } @else {
                              <span class="table-sub">—</span>
                            }
                          </td>
                          <td class="table-actions-cell">
                            <button class="content-item-btn" type="button" (click)="openServiceModal(s)">Edit</button>
                            <button class="content-item-btn content-item-btn--danger"
                              type="button"
                              [class.confirming]="confirmDelete === 'services-'+s.id"
                              (click)="onServiceDelete(s)">
                              {{ confirmDelete === 'services-'+s.id ? 'Confirm?' : 'Delete' }}
                            </button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>
          }

          <!-- ════════════════════════════════════════════
               FAQ
          ════════════════════════════════════════════════ -->
          @if (tab === 'faq') {
            <div class="content-panel">
              <div class="content-panel-actions">
                <button class="app-btn app-btn--primary" (click)="openFaqModal()">
                  <span aria-hidden="true">+</span> New FAQ
                </button>
              </div>

              @if (faqs.length === 0) {
                <div class="admin-empty">No FAQs yet.</div>
              } @else {
                <div class="faq-list">
                  @for (f of faqs; track f.id) {
                    <div class="faq-item" (click)="openFaqModal(f)">
                      <div class="faq-item-left">
                        @if (f.category) {
                          <span class="faq-cat-badge">{{ f.category }}</span>
                        }
                      </div>
                      <div class="faq-item-body">
                        <div class="faq-q">{{ f.question }}</div>
                        <div class="faq-a">{{ (f.answer || '') | slice:0:80 }}{{ (f.answer || '').length > 80 ? '…' : '' }}</div>
                      </div>
                      <div class="faq-item-actions" (click)="$event.stopPropagation()">
                        <button class="faq-delete-btn"
                          [class.faq-delete-btn--confirming]="confirmDelete === 'faq-'+f.id"
                          (click)="onFaqDelete(f)">
                          {{ confirmDelete === 'faq-'+f.id ? 'Confirm?' : 'Delete' }}
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }

          <!-- ════════════════════════════════════════════
               CONTACT MESSAGES
          ══════════════════════��═════════════════════════ -->
          @if (tab === 'contact') {
            <div class="content-panel">
              @if (messages.length === 0) {
                <div class="admin-empty">No contact messages.</div>
              } @else {
                <div class="contact-list">
                  @for (m of messages; track m.id) {
                    <div class="contact-item" [class.contact-item--unread]="!m.isRead">
                      <div class="contact-item-header">
                        <span class="contact-subject">{{ m.subject || '(no subject)' }}</span>
                        @if (!m.isRead) {
                          <span class="contact-unread-dot" aria-label="Unread"></span>
                        }
                        <span class="contact-date mono" style="font-size:0.6875rem;color:var(--ink-muted)">
                          {{ m.createdAt | date:'medium' }}
                        </span>
                      </div>
                      <div class="contact-item-meta">
                        <span class="mono" style="font-size:0.8125rem;font-weight:600">{{ m.name }}</span>
                        <span class="mono" style="font-size:0.8125rem;color:var(--ink-soft)"> · {{ m.email }}</span>
                        @if (m.phone) {
                          <span class="mono" style="font-size:0.8125rem;color:var(--ink-muted)"> · {{ m.phone }}</span>
                        }
                      </div>
                      <p class="contact-message">{{ m.message }}</p>
                      <div class="contact-item-actions">
                        @if (!m.isRead) {
                          <button class="admin-action-btn" (click)="markRead(m)">Mark as read</button>
                        }
                        <button class="admin-action-btn admin-action-btn--danger"
                          [class.confirming]="confirmDelete === 'contact-'+m.id"
                          (click)="onContactDelete(m)">
                          {{ confirmDelete === 'contact-'+m.id ? 'Confirm?' : 'Delete' }}
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }

        }

      </main>
    </div>

    <!-- ═══ TESTIMONIAL MODAL ═══ -->
    @if (showTestimonialModal) {
      <div class="modal-overlay" (click)="closeTestimonialModal()" role="dialog">
        <div class="modal-panel" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">
              {{ editingTestimonial ? 'Edit Testimonial' : 'New Testimonial' }}
            </h3>
            <button class="modal-close" (click)="closeTestimonialModal()" aria-label="Close">✕</button>
          </div>
          <div class="modal-body">
            <div class="admin-form-grid">
              <div>
                <label class="admin-form-label" for="tm-name">Name</label>
                <input id="tm-name" type="text" class="admin-form-input" [(ngModel)]="tmForm.name">
              </div>
              <div>
                <label class="admin-form-label" for="tm-role">Role</label>
                <input id="tm-role" type="text" class="admin-form-input" [(ngModel)]="tmForm.role" placeholder="CEO, Designer…">
              </div>
              <div class="admin-form-grid--full">
                <label class="admin-form-label" for="tm-content">Content</label>
                <textarea id="tm-content" class="admin-form-input" rows="4" [(ngModel)]="tmForm.content"></textarea>
              </div>
              <div>
                <label class="admin-form-label" for="tm-rating">Rating</label>
                <input id="tm-rating" type="number" class="admin-form-input" [(ngModel)]="tmForm.rating" min="1" max="5">
              </div>
              <div>
                <label class="admin-form-label">Avatar</label>
                <label class="app-btn app-btn--secondary modal-file-btn">
                  <input type="file" accept="image/*" (change)="onTmAvatarFile($event)" hidden>
                  {{ tmAvatarFile?.name || 'Upload avatar' }}
                </label>
              </div>
              <div class="admin-form-grid--full">
                <label class="admin-checkbox">
                  <input type="checkbox" [(ngModel)]="tmForm.isFeatured" checked>
                  <span>Featured</span>
                </label>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="app-btn app-btn--ghost" (click)="closeTestimonialModal()">Cancel</button>
            <button class="app-btn app-btn--primary" [disabled]="saving" (click)="saveTestimonial()">
              {{ saving ? 'Saving…' : 'Save' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- ═══ SERVICE MODAL ═══ -->
    @if (showServiceModal) {
      <div class="modal-overlay" (click)="closeServiceModal()" role="dialog">
        <div class="modal-panel modal-panel--narrow" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">
              {{ editingService ? 'Edit Service' : 'New Service' }}
            </h3>
            <button class="modal-close" (click)="closeServiceModal()" aria-label="Close">✕</button>
          </div>
          <div class="modal-body">
            <div class="admin-form-grid">
              <div>
                <label class="admin-form-label" for="svc-name">Service Name</label>
                <input id="svc-name" type="text" class="admin-form-input" [(ngModel)]="svcForm.name" placeholder="Concerts, Seminars…">
              </div>
              <div>
                <label class="admin-form-label">Icon</label>
                <label class="app-btn app-btn--secondary modal-file-btn">
                  <input type="file" accept="image/*" (change)="onSvcIconFile($event)" hidden>
                  {{ svcIconFile?.name || (svcForm.icon ? 'Change icon' : 'Upload icon') }}
                </label>
              </div>
              <div class="admin-form-grid--full">
                <label class="admin-form-label" for="svc-desc">Description</label>
                <textarea id="svc-desc" class="admin-form-input" rows="3" [(ngModel)]="svcForm.description" placeholder="What this service covers…"></textarea>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="app-btn app-btn--ghost" (click)="closeServiceModal()">Cancel</button>
            <button class="app-btn app-btn--primary" [disabled]="saving" (click)="saveService()">
              {{ saving ? 'Saving…' : 'Save' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- ═══ FAQ MODAL ═══ -->
    @if (showFaqModal) {
      <div class="modal-overlay" (click)="closeFaqModal()" role="dialog">
        <div class="modal-panel" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">{{ editingFaq ? 'Edit FAQ' : 'New FAQ' }}</h3>
            <button class="modal-close" (click)="closeFaqModal()" aria-label="Close">✕</button>
          </div>
          <div class="modal-body">
            <div class="admin-form-grid">
              <div class="admin-form-grid--full">
                <label class="admin-form-label" for="faq-q">Question</label>
                <input id="faq-q" type="text" class="admin-form-input" [(ngModel)]="faqForm.question">
              </div>
              <div class="admin-form-grid--full">
                <label class="admin-form-label" for="faq-a">Answer</label>
                <textarea id="faq-a" class="admin-form-input" rows="4" [(ngModel)]="faqForm.answer"></textarea>
              </div>
              <div>
                <label class="admin-form-label" for="faq-cat">Category</label>
                <select id="faq-cat" class="admin-form-input" [(ngModel)]="faqForm.category">
                  <option value="">General</option>
                  @for (cat of FAQ_CATEGORIES; track cat) {
                    <option [value]="cat">{{ cat }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="admin-form-label" for="faq-order">Sort Order</label>
                <input id="faq-order" type="number" class="admin-form-input" [(ngModel)]="faqForm.sortOrder">
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="app-btn app-btn--ghost" (click)="closeFaqModal()">Cancel</button>
            <button class="app-btn app-btn--primary" [disabled]="saving" (click)="saveFaq()">
              {{ saving ? 'Saving…' : 'Save' }}
            </button>
          </div>
        </div>
      </div>
    }

  `,
})
export class AdminContentComponent implements OnInit {
  user: User | null = null;
  loading = true;
  saving = false;
  tab: 'testimonials' | 'services' | 'faq' | 'contact' = 'testimonials';
  confirmDelete: string | null = null;

  // Data
  testimonials: Testimonial[] = [];
  services: ServiceItem[] = [];
  faqs: FaqItem[] = [];
  messages: ContactMessage[] = [];

  // Testimonial form
  showTestimonialModal = false;
  editingTestimonial: Testimonial | null = null;
  tmForm = { name: '', role: '', content: '', rating: 5, isFeatured: false };
  tmAvatarFile: File | null = null;

  // Service form
  showServiceModal = false;
  editingService: ServiceItem | null = null;
  svcForm = { name: '', description: '', icon: null as string | null };
  svcIconFile: File | null = null;

  // FAQ form
  showFaqModal = false;
  editingFaq: FaqItem | null = null;
  faqForm = { question: '', answer: '', category: '', sortOrder: 0 };

  readonly FAQ_CATEGORIES = FAQ_CATEGORIES;

  private contentService = inject(AdminContentService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  get unreadCount(): number {
    return this.messages.filter(m => !m.isRead).length;
  }

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    Promise.all([
      this.loadData('testimonials'),
      this.loadData('services'),
      this.loadData('faq'),
      this.loadData('contact'),
    ]).then(() => {
      this.loading = false;
      this.cdr.detectChanges();
    });
  }

  private async loadData(section: string): Promise<void> {
    if (section === 'testimonials') {
      await new Promise<void>((resolve) => {
        this.contentService.listTestimonials().subscribe((data) => {
          this.testimonials = data; resolve();
        });
      });
    } else if (section === 'services') {
      await new Promise<void>((resolve) => {
        this.contentService.listServices().subscribe((data) => {
          this.services = data; resolve();
        });
      });
    } else if (section === 'faq') {
      await new Promise<void>((resolve) => {
        this.contentService.listFaq().subscribe((data) => {
          this.faqs = data; resolve();
        });
      });
    } else {
      await new Promise<void>((resolve) => {
        this.contentService.listContactMessages().subscribe((data) => {
          this.messages = data; resolve();
        });
      });
    }
  }

  switchTab(tab: 'testimonials' | 'services' | 'faq' | 'contact'): void {
    this.tab = tab;
    this.confirmDelete = null;
  }

  // ── Testimonial ───────────────────────────────────────────────────────

  openTestimonialModal(t?: Testimonial): void {
    this.editingTestimonial = t || null;
    this.tmForm = t
      ? { name: t.name, role: t.role || '', content: t.content, rating: t.rating, isFeatured: t.isFeatured }
      : { name: '', role: '', content: '', rating: 5, isFeatured: false };
    this.tmAvatarFile = null;
    this.showTestimonialModal = true;
  }

  closeTestimonialModal(): void {
    this.showTestimonialModal = false;
    this.editingTestimonial = null;
    this.tmAvatarFile = null;
  }

  onTmAvatarFile(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    this.tmAvatarFile = input.files?.[0] || null;
  }

  saveTestimonial(): void {
    this.saving = true;
    this.cdr.detectChanges();

    const fd = new FormData();
    fd.append('name', this.tmForm.name);
    if (this.tmForm.role) fd.append('role', this.tmForm.role);
    fd.append('content', this.tmForm.content);
    fd.append('rating', String(this.tmForm.rating));
    fd.append('isFeatured', String(this.tmForm.isFeatured));
    if (this.tmAvatarFile) fd.append('avatar', this.tmAvatarFile);

    const op = this.editingTestimonial
      ? this.contentService.updateTestimonial(this.editingTestimonial.id, fd)
      : this.contentService.createTestimonial(fd);

    op.subscribe({
      next: (updated) => {
        this.saving = false;
        this.closeTestimonialModal();
        if (this.editingTestimonial) {
          const idx = this.testimonials.findIndex(t => t.id === updated.id);
          if (idx >= 0) this.testimonials[idx] = updated;
        } else {
          this.testimonials.unshift(updated);
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  onTestimonialDelete(t: Testimonial): void {
    const key = 'testimonials-' + t.id;
    if (this.confirmDelete === key) {
      this.confirmDelete = null;
      this.contentService.deleteTestimonial(t.id).subscribe({
        next: () => {
          this.testimonials = this.testimonials.filter(x => x.id !== t.id);
          this.cdr.detectChanges();
        },
      });
    } else {
      this.confirmDelete = key;
    }
  }

  // ── Service ───────────────────────────────────────────────────────────

  openServiceModal(s?: ServiceItem): void {
    this.editingService = s || null;
    this.svcForm = s
      ? { name: s.name, description: s.description || '', icon: s.icon }
      : { name: '', description: '', icon: null };
    this.svcIconFile = null;
    this.showServiceModal = true;
  }

  closeServiceModal(): void {
    this.showServiceModal = false;
    this.editingService = null;
    this.svcIconFile = null;
  }

  onSvcIconFile(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    this.svcIconFile = input.files?.[0] || null;
  }

  saveService(): void {
    this.saving = true;
    this.cdr.detectChanges();

    const fd = new FormData();
    fd.append('name', this.svcForm.name);
    if (this.svcForm.description) fd.append('description', this.svcForm.description);
    if (this.svcIconFile) fd.append('icon', this.svcIconFile);

    const op = this.editingService
      ? this.contentService.updateService(this.editingService.id, fd)
      : this.contentService.createService(fd);

    op.subscribe({
      next: (updated) => {
        this.saving = false;
        this.closeServiceModal();
        if (this.editingService) {
          const idx = this.services.findIndex(s => s.id === updated.id);
          if (idx >= 0) this.services[idx] = updated;
        } else {
          this.services.unshift(updated);
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  onServiceDelete(s: ServiceItem): void {
    const key = 'services-' + s.id;
    if (this.confirmDelete === key) {
      this.confirmDelete = null;
      this.contentService.deleteService(s.id).subscribe({
        next: () => {
          this.services = this.services.filter(x => x.id !== s.id);
          this.cdr.detectChanges();
        },
      });
    } else {
      this.confirmDelete = key;
    }
  }

  // ── FAQ ───────────────────────────────────────────────────────────────

  openFaqModal(f?: FaqItem): void {
    this.editingFaq = f || null;
    this.faqForm = f
      ? { question: f.question, answer: f.answer, category: f.category || '', sortOrder: f.sortOrder ?? 0 }
      : { question: '', answer: '', category: '', sortOrder: 0 };
    this.showFaqModal = true;
  }

  closeFaqModal(): void {
    this.showFaqModal = false;
    this.editingFaq = null;
  }

  saveFaq(): void {
    this.saving = true;
    this.cdr.detectChanges();

    const body = {
      question: this.faqForm.question,
      answer: this.faqForm.answer,
      ...(this.faqForm.category ? { category: this.faqForm.category } : {}),
      sortOrder: this.faqForm.sortOrder,
    };

    const op = this.editingFaq
      ? this.contentService.updateFaq(this.editingFaq.id, body)
      : this.contentService.createFaq(body);

    op.subscribe({
      next: (updated) => {
        this.saving = false;
        this.closeFaqModal();
        if (this.editingFaq) {
          const idx = this.faqs.findIndex(f => f.id === updated.id);
          if (idx >= 0) this.faqs[idx] = updated;
        } else {
          this.faqs.unshift(updated);
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  onFaqDelete(f: FaqItem): void {
    const key = 'faq-' + f.id;
    if (this.confirmDelete === key) {
      this.confirmDelete = null;
      this.contentService.deleteFaq(f.id).subscribe({
        next: () => {
          this.faqs = this.faqs.filter(x => x.id !== f.id);
          this.cdr.detectChanges();
        },
      });
    } else {
      this.confirmDelete = key;
    }
  }

  // ── Contact ────────────────────────────────────────────────────────────

  markRead(m: ContactMessage): void {
    this.contentService.markAsRead(m.id).subscribe({
      next: () => {
        m.isRead = true;
        this.cdr.detectChanges();
      },
    });
  }

  onContactDelete(m: ContactMessage): void {
    const key = 'contact-' + m.id;
    if (this.confirmDelete === key) {
      this.confirmDelete = null;
      this.contentService.deleteContactMessage(m.id).subscribe({
        next: () => {
          this.messages = this.messages.filter(x => x.id !== m.id);
          this.cdr.detectChanges();
        },
      });
    } else {
      this.confirmDelete = key;
    }
  }

  resolveUrl(path: string | null): string {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return environment.uploadBaseUrl + path;
  }

  logout(): void {
    this.authService.logout();
  }
}
