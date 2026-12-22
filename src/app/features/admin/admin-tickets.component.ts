import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TicketService } from '../../core/services/ticket.service';
import { EventService } from '../../core/services/event.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { Ticket } from '../../core/models/ticket.model';
import { Event, EventClass } from '../../core/models/event.model';
import { User } from '../../core/models/user.model';
import { environment } from '../../../environments/environment';

interface VerifyResult {
  ticket: any | null;
  alreadyCheckedIn: boolean;
  checkedInAt?: string;
  checkedInBy?: any;
  event?: any;
  eventClass?: any;
  error?: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, PaginationComponent],
  selector: 'app-admin-tickets',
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
            <h1 class="admin-title">Tickets</h1>
            <p class="admin-sub">Browse, verify, and manage all ticket entries</p>
          </div>
        </div>

        <!-- Verify panel -->
        <div class="ticket-verify-panel">
          <div class="ticket-verify-header">
            <span class="ticket-verify-title">✦ Verify Entry</span>
            <span class="ticket-verify-sub">Enter or scan a ticket code to check-in a guest</span>
          </div>
          <div class="ticket-verify-body">
            <div class="ticket-verify-input-row">
              <input
                type="text"
                class="ticket-verify-input"
                placeholder="Enter ticket code (e.g. AB12CD34)"
                [(ngModel)]="verifyCode"
                (keyup.enter)="doVerify()"
                [disabled]="verifying"
                autocomplete="off"
                spellcheck="false">
              <button
                class="app-btn app-btn--primary ticket-verify-btn"
                (click)="doVerify()"
                [disabled]="!verifyCode?.trim() || verifying">
                {{ verifying ? 'Verifying…' : 'Verify' }}
              </button>
            </div>
            @if (verifyResult) {
              <div
                [class]="'ticket-verify-result' + (verifyResult.alreadyCheckedIn ? ' ticket-verify-result--warning' : (verifyResult.error ? ' ticket-verify-result--error' : ' ticket-verify-result--success'))">
                @if (verifyResult.error) {
                  <div class="ticket-verify-result-label">✕ ERROR</div>
                  <div class="ticket-verify-result-text">{{ verifyResult.error }}</div>
                } @else if (verifyResult.alreadyCheckedIn) {
                  <div class="ticket-verify-result-label">⚠ ALREADY CHECKED IN</div>
                  <div class="ticket-verify-result-text">
                    Code <strong>{{ verifyResult.ticket?.code }}</strong> ·
                    {{ verifyResult.eventClass?.name }} ·
                    {{ verifyResult.event?.title }}
                  </div>
                  @if (verifyResult.checkedInAt) {
                    <div class="ticket-verify-result-meta">
                      Checked in at {{ verifyResult.checkedInAt | date: 'HH:mm:ss' }}
                      @if (verifyResult.checkedInBy) {
                        by {{ verifyResult.checkedInBy.name }}
                      }
                    </div>
                  }
                } @else {
                  <div class="ticket-verify-result-label">✓ ENTRY CONFIRMED</div>
                  <div class="ticket-verify-result-text">
                    Code <strong>{{ verifyResult.ticket?.code }}</strong> ·
                    {{ verifyResult.eventClass?.name }} ·
                    {{ verifyResult.event?.title }}
                  </div>
                  @if (verifyResult.ticket?.user) {
                    <div class="ticket-verify-result-meta">
                      Buyer: {{ verifyResult.ticket.user.name }} ({{ verifyResult.ticket.user.email }})
                    </div>
                  }
                }
              </div>
            }
          </div>
        </div>

        <!-- Toolbar -->
        <div class="ev-toolbar">
          <div class="ev-toolbar-row">
            <div class="ev-toolbar-controls">
              <div class="ev-search-wrap">
                <span class="ev-search-icon">⌕</span>
                <input
                  type="text"
                  class="ev-search-input"
                  placeholder="Search by code…"
                  [value]="codeSearch"
                  (input)="onCodeSearchInput($any($event.target).value)"
                  style="width:180px">
              </div>
              <div class="role-chip-group">
                @for (chip of statusChips; track chip.value) {
                  <button
                    [class]="'ev-chip' + (filterStatus === chip.value ? ' ev-chip--active' : '')"
                    (click)="changeStatus(chip.value)"
                    type="button">
                    {{ chip.label }}
                  </button>
                }
              </div>
              <label class="ev-perpage-label">Per page</label>
              <select class="ev-perpage-select" [ngModel]="perPage" (ngModelChange)="setPerPage($event)">
                @for (n of perPageOptions; track n) {
                  <option [ngValue]="n">{{ n }}</option>
                }
              </select>
            </div>
            <div class="ev-status-count">{{ meta.total }} tickets</div>
          </div>
          <div class="ev-filter-tabs">
            <button
              [class]="'ev-filter-tab' + (filterEventClassId === null ? ' ev-filter-tab--active' : '')"
              (click)="changeEventClass(null)"
              type="button">All Events</button>
            @for (ec of eventClassOptions; track ec.id) {
              <button
                [class]="'ev-filter-tab' + (filterEventClassId === ec.id ? ' ev-filter-tab--active' : '')"
                (click)="changeEventClass(ec.id)"
                type="button">
                {{ ec.label }}
              </button>
            }
          </div>
        </div>

        <!-- Tickets table -->
        @if (loading) {
          <div class="app-spinner"></div>
        } @else {
          <div class="admin-panel">
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Buyer</th>
                    <th>Event</th>
                    <th class="text-right" style="text-align:right">Price</th>
                    <th>Status</th>
                    <th>Checked In</th>
                    <th class="text-right" style="text-align:right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (t of tickets; track t.id) {
                    <tr>
                      <td>
                        <div class="ticket-code-cell">
                          <span class="ticket-code">{{ t.code }}</span>
                          <button
                            class="ticket-code-copy"
                            (click)="copyCode(t.code)"
                            title="Copy code">⧉</button>
                        </div>
                      </td>
                      <td>
                        <div class="user-row">
                          @if (t.user?.avatar) {
                            <img class="user-avatar user-avatar--sm" [src]="resolveUrl(t.user.avatar)" [alt]="t.user.name">
                          } @else {
                            <div class="user-avatar user-avatar--sm user-avatar--initial">{{ t.user?.name?.charAt(0)?.toUpperCase() || '?' }}</div>
                          }
                          <div class="user-label">
                            <span class="table-primary">{{ t.user?.name }}</span>
                            <span class="table-sub">{{ t.user?.email }}</span>
                          </div>
                        </div>
                      </td>
                      <td style="max-width:180px">
                        <div class="table-primary" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                          {{ t.eventClass?.event?.title }}
                        </div>
                        <div class="table-sub">{{ t.eventClass?.name }}</div>
                      </td>
                      <td class="text-right mono" style="text-align:right;white-space:nowrap">
                        Rp {{ t.total | number }}
                      </td>
                      <td>
                        <span [class]="'ticket-status-pill ticket-status-pill--' + t.status?.toLowerCase()">
                          {{ t.status }}
                        </span>
                      </td>
                      <td class="table-sub" style="font-size:0.75rem">
                        @if (t.checkedInAt) {
                          {{ t.checkedInAt | date: 'dd MMM HH:mm' }}
                          @if (t.checkedInBy) {
                            <div class="table-sub" style="font-size:0.6875rem">by staff #{{ t.checkedInBy }}</div>
                          }
                        } @else {
                          <span style="color:var(--ink-muted)">—</span>
                        }
                      </td>
                      <td class="text-right" style="text-align:right;white-space:nowrap">
                        <div class="user-actions">
                          @if (t.status === 'PENDING' || t.status === 'ACTIVE') {
                            <button
                              class="admin-action-btn"
                              (click)="verifyFromRow(t)"
                              title="Check in"
                              [disabled]="verifying">
                              ✓
                            </button>
                          }
                          @if (t.status === 'CHECKED_IN') {
                            <button
                              class="admin-action-btn admin-action-btn--danger"
                              (click)="uncheckTicket(t)"
                              title="Undo check-in"
                              [disabled]="verifying">
                              ↺
                            </button>
                          }
                          <button
                            class="admin-action-btn"
                            (click)="copyCode(t.code)"
                            title="Copy code">⧉</button>
                        </div>
                      </td>
                    </tr>
                  }
                  @if (tickets.length === 0) {
                    <tr>
                      <td colspan="7">
                        <div class="admin-empty">No tickets found.</div>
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

  `,
})
export class AdminTicketsComponent implements OnInit {
  user: User | null = null;

  tickets: Ticket[] = [];
  meta = { page: 1, perPage: 10, total: 0, totalPages: 1 };
  loading = true;
  filterStatus = '';
  filterEventClassId: number | null = null;
  codeSearch = '';
  perPage = 10;
  perPageOptions = [10, 20, 50];
  private page = 1;
  private codeSearchTimeout: any = null;

  eventClassOptions: Array<{ id: number; label: string }> = [];
  verifyCode = '';
  verifyResult: VerifyResult | null = null;
  verifying = false;

  statusChips = [
    { label: 'All', value: '' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Checked In', value: 'CHECKED_IN' },
    { label: 'Expired', value: 'EXPIRED' },
  ];

  private ticketService = inject(TicketService);
  private eventService = inject(EventService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.loadEventClassOptions();
    this.loadPage(1);
  }

  loadEventClassOptions(): void {
    this.eventService.list({ perPage: 100 }).subscribe({
      next: (events: Event[]) => {
        const all: Array<{ id: number; label: string }> = [];
        events.forEach(ev => {
          (ev.ticketClasses || []).forEach(c => {
            all.push({ id: c.id, label: `${ev.title} — ${c.name}` });
          });
        });
        this.eventClassOptions = all;
        this.cdr.detectChanges();
      },
      error: () => this.cdr.detectChanges(),
    });
  }

  loadPage(p: number): void {
    this.page = p;
    this.loading = true;
    this.cdr.detectChanges();
    this.ticketService.adminList({
      status: this.filterStatus || undefined,
      eventClassId: this.filterEventClassId ?? undefined,
      code: this.codeSearch.trim().toUpperCase() || undefined,
      page: p,
      perPage: this.perPage,
    }).subscribe({
      next: (res: any) => {
        this.tickets = res?.data?.tickets || [];
        this.meta = res?.meta || this.meta;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('[AdminTickets] list error:', err);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onCodeSearchInput(val: string): void {
    this.codeSearch = val;
    if (this.codeSearchTimeout) clearTimeout(this.codeSearchTimeout);
    this.codeSearchTimeout = setTimeout(() => this.loadPage(1), 350);
  }

  changeStatus(status: string): void {
    this.filterStatus = status;
    this.loadPage(1);
  }

  changeEventClass(id: number | null): void {
    this.filterEventClassId = id;
    this.loadPage(1);
  }

  setPerPage(n: number): void {
    this.perPage = n;
    this.loadPage(1);
  }

  // ── Verify ───────────────────────���───────────────────────
  doVerify(): void {
    const code = this.verifyCode.trim().toUpperCase();
    if (!code) return;
    this.verifying = true;
    this.verifyResult = null;
    this.cdr.detectChanges();

    this.ticketService.adminVerify(code).subscribe({
      next: (res: any) => {
        const d = res?.data || res;
        this.verifyResult = {
          ticket: d?.ticket,
          alreadyCheckedIn: d?.alreadyCheckedIn,
          checkedInAt: d?.checkedInAt,
          checkedInBy: d?.checkedInBy,
          event: d?.event,
          eventClass: d?.eventClass,
        };
        this.verifying = false;
        this.verifyCode = '';
        this.loadPage(this.page);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.verifyResult = { ticket: null, alreadyCheckedIn: false, error: err?.error?.message || 'Verification failed' };
        this.verifying = false;
        this.cdr.detectChanges();
      },
    });
  }

  verifyFromRow(t: Ticket): void {
    this.verifyCode = t.code;
    this.doVerify();
  }

  uncheckTicket(t: Ticket): void {
    if (!confirm(`Undo check-in for ticket ${t.code}?`)) return;
    this.ticketService.adminUncheck(t.id).subscribe({
      next: () => {
        this.loadPage(this.page);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('[AdminTickets] uncheck:', err);
        this.cdr.detectChanges();
      },
    });
  }

  copyCode(code: string): void {
    navigator.clipboard?.writeText(code).catch(() => {});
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
