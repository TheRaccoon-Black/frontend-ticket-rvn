import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { User } from '../../core/models/user.model';
import { environment } from '../../../environments/environment';

interface UserForm {
  id?: number;
  name: string;
  email: string;
  password: string;
  role: string;
  status: string;
  avatar: string;
  avatarFile: File | null;
}

interface RoleChip {
  label: string;
  value: string;
}

interface StatusChip {
  label: string;
  value: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, StatusBadgeComponent, PaginationComponent],
  selector: 'app-admin-users',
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
            <h1 class="admin-title">Users</h1>
            <p class="admin-sub">Manage user accounts, roles, and statuses</p>
          </div>
          <button class="app-btn app-btn--primary" (click)="openCreate()">+ New User</button>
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
                  placeholder="Search name or email…"
                  [value]="searchQuery"
                  (input)="onSearchInput($any($event.target).value)">
              </div>
              <div class="role-chip-group">
                @for (chip of roleChips; track chip.value) {
                  <button
                    [class]="'ev-chip' + (filterRole === chip.value ? ' ev-chip--active' : '')"
                    (click)="changeRole(chip.value)"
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
            <div class="ev-status-count">{{ meta.total }} users</div>
          </div>
          <div class="ev-filter-tabs">
            @for (chip of statusChips; track chip.value) {
              <button
                [class]="'ev-filter-tab' + (filterStatus === chip.value ? ' ev-filter-tab--active' : '')"
                (click)="changeStatus(chip.value)"
                type="button">
                {{ chip.label }}
              </button>
            }
          </div>
        </div>

        <!-- Users table -->
        @if (loading) {
          <div class="app-spinner"></div>
        } @else {
          <div class="admin-panel">
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th class="text-right" style="text-align:right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (u of users; track u.id) {
                    <tr>
                      <td style="white-space:nowrap">
                        <div class="user-row">
                          @if (u.avatar) {
                            <img class="user-avatar" [src]="resolveUrl(u.avatar)" [alt]="u.name">
                          } @else {
                            <div class="user-avatar user-avatar--initial">{{ u.name?.charAt(0)?.toUpperCase() || '?' }}</div>
                          }
                          <div class="user-label">
                            <span class="table-primary">{{ u.name }}</span>
                            <span class="table-sub mono">#{{ u.id }}</span>
                          </div>
                        </div>
                      </td>
                      <td class="table-sub" style="display:block">{{ u.email }}</td>
                      <td><span class="role-badge" [class]="'role-badge--' + u.role?.toLowerCase()">{{ u.role }}</span></td>
                      <td><app-status-badge [status]="u.status"></app-status-badge></td>
                      <td class="mono table-sub">{{ u.createdAt | date: 'dd MMM yyyy' }}</td>
                      <td class="text-right" style="text-align:right;white-space:nowrap">
                        <div class="user-actions">
                          <button class="admin-action-btn" (click)="openEdit(u)" title="Edit">✎</button>
                          <button
                            class="admin-action-btn"
                            [class.admin-action-btn--warn]="u.status === 'ACTIVE'"
                            [class.admin-action-btn--danger]="u.status === 'DEACTIVATED'"
                            (click)="toggleStatus(u)"
                            [title]="u.status === 'ACTIVE' ? 'Deactivate' : 'Reactivate'">
                            {{ u.status === 'ACTIVE' ? '⊘' : '↺' }}
                          </button>
                          <button
                            class="admin-action-btn admin-action-btn--danger"
                            (click)="deleteUser(u)"
                            [disabled]="u.id === user?.id"
                            [title]="u.id === user?.id ? 'Cannot delete yourself' : 'Delete'">
                            ✕
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                  @if (users.length === 0) {
                    <tr>
                      <td colspan="6">
                        <div class="admin-empty">No users found.</div>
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

    <!-- Create / Edit User Modal -->
    @if (userForm) {
      <div class="modal-overlay" (click)="closeUserForm()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">{{ userForm.id ? 'Edit User' : 'New User' }}</h3>
            <button class="modal-close" (click)="closeUserForm()">✕</button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="saveUser()" #f="ngForm" class="form-grid">
              <div class="form-field">
                <label for="u-name">Name *</label>
                <input id="u-name" type="text" name="name" [(ngModel)]="userForm.name" required minlength="2" placeholder="Full name">
              </div>
              <div class="form-field">
                <label for="u-email">Email *</label>
                <input id="u-email" type="email" name="email" [(ngModel)]="userForm.email" required placeholder="email@example.com">
              </div>
              @if (!userForm.id) {
                <div class="form-field">
                  <label for="u-pass">Password *</label>
                  <input id="u-pass" type="text" name="password" [(ngModel)]="userForm.password" required minlength="8" placeholder="Min. 8 characters">
                </div>
              } @else {
                <div class="form-field">
                  <label for="u-pass2">New Password</label>
                  <input id="u-pass2" type="text" name="password" [(ngModel)]="userForm.password" minlength="8" placeholder="Leave blank to keep current">
                </div>
              }
              <div class="form-field">
                <label for="u-role">Role</label>
                <select id="u-role" name="role" [(ngModel)]="userForm.role">
                  <option value="USER">User</option>
                  <option value="STAFF">Staff</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              @if (userForm.id) {
                <div class="form-field">
                  <label for="u-status">Status</label>
                  <select id="u-status" name="status" [(ngModel)]="userForm.status">
                    <option value="ACTIVE">Active</option>
                    <option value="DEACTIVATED">Deactivated</option>
                  </select>
                </div>
              }
              <div class="form-field form-field--full">
                <label for="u-avatar">Avatar</label>
                @if (computedAvatarUrl) {
                  <div class="cover-preview">
                    <img [src]="computedAvatarUrl" alt="Avatar preview">
                    <button type="button" class="cover-remove" (click)="removeAvatar()">✕</button>
                  </div>
                }
                <label class="cover-upload-label">
                  <span>Upload avatar</span>
                  <input id="u-avatar" type="file" name="avatar" accept="image/*"
                    (change)="onAvatarSelected($event)">
                </label>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="app-btn app-btn--ghost" (click)="closeUserForm()">Cancel</button>
            <button class="app-btn app-btn--primary" [disabled]="!f.valid || saving" (click)="saveUser()">
              {{ saving ? 'Saving…' : (userForm.id ? 'Save Changes' : 'Create User') }}
            </button>
          </div>
        </div>
      </div>
    }

  `,
})
export class AdminUsersComponent implements OnInit {
  user: User | null = null;

  users: User[] = [];
  meta = { page: 1, perPage: 10, total: 0, totalPages: 1 };
  loading = true;
  filterRole = '';
  filterStatus = '';
  searchQuery = '';
  perPage = 10;
  perPageOptions = [10, 20, 50];
  private page = 1;
  private searchTimeout: any = null;

  roleChips: RoleChip[] = [
    { label: 'All Roles', value: '' },
    { label: 'User', value: 'USER' },
    { label: 'Staff', value: 'STAFF' },
    { label: 'Admin', value: 'ADMIN' },
  ];

  statusChips: StatusChip[] = [
    { label: 'All Statuses', value: '' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Deactivated', value: 'DEACTIVATED' },
  ];

  userForm: UserForm | null = null;
  avatarFile: File | null = null;
  avatarPreviewUrl: string | null = null;
  saving = false;

  private userService = inject(UserService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    this.loadPage(1);
  }

  loadPage(p: number): void {
    this.page = p;
    this.loading = true;
    this.cdr.detectChanges();
    this.userService.list({
      role: this.filterRole || undefined,
      status: this.filterStatus || undefined,
      search: this.searchQuery.trim() || undefined,
      page: p,
      perPage: this.perPage,
    }).subscribe({
      next: (res: any) => {
        this.users = res?.data?.users || res?.data || [];
        this.meta = res?.meta || this.meta;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('[AdminUsers] list error:', err);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchInput(val: string): void {
    this.searchQuery = val;
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadPage(1), 350);
  }

  changeRole(role: string): void {
    this.filterRole = role;
    this.loadPage(1);
  }

  changeStatus(status: string): void {
    this.filterStatus = status;
    this.loadPage(1);
  }

  setPerPage(n: number): void {
    this.perPage = n;
    this.loadPage(1);
  }

  // ── CRUD ──────────────────────────────────────────────────
  openCreate(): void {
    this.userForm = {
      name: '', email: '', password: '',
      role: 'USER', status: 'ACTIVE', avatar: '', avatarFile: null,
    };
    this.avatarFile = null;
    this.avatarPreviewUrl = null;
    this.cdr.detectChanges();
  }

  openEdit(u: User): void {
    this.userForm = {
      id: u.id, name: u.name, email: u.email,
      password: '', role: u.role, status: u.status,
      avatar: u.avatar || '', avatarFile: null,
    };
    this.avatarFile = null;
    this.avatarPreviewUrl = null;
    this.cdr.detectChanges();
  }

  closeUserForm(): void {
    this.userForm = null;
    this.avatarFile = null;
    this.avatarPreviewUrl = null;
    this.cdr.detectChanges();
  }

  onAvatarSelected(ev: any): void {
    const file = ev.target?.files?.[0] || null;
    this.avatarFile = file;
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.avatarPreviewUrl = reader.result as string;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    } else {
      this.avatarPreviewUrl = this.userForm?.avatar || null;
    }
    this.cdr.detectChanges();
  }

  removeAvatar(): void {
    if (!this.userForm) return;
    this.userForm.avatar = '';
    this.avatarFile = null;
    this.avatarPreviewUrl = null;
    this.cdr.detectChanges();
  }

  get computedAvatarUrl(): string | null {
    if (this.avatarPreviewUrl) return this.avatarPreviewUrl;
    if (this.userForm?.avatar) {
      const img = this.userForm.avatar;
      if (img.startsWith('http') || img.startsWith('data:')) return img;
      return environment.uploadBaseUrl + img;
    }
    return null;
  }

  saveUser(): void {
    if (!this.userForm) return;
    this.saving = true;

    const isCreate = !this.userForm.id;
    const payload: Record<string, any> = {
      name: this.userForm.name,
      email: this.userForm.email,
      role: this.userForm.role,
    };
    if (isCreate) {
      payload['password'] = this.userForm.password;
      if (this.avatarFile) payload['avatar'] = undefined;
    } else {
      if (this.userForm.password) payload['password'] = this.userForm.password;
      payload['status'] = this.userForm.status;
      if (!this.avatarFile) payload['avatar'] = this.userForm.avatar || null;
    }

    let op: any;
    if (this.avatarFile && isCreate) {
      op = this.userService.createWithFile(this.avatarFile, payload);
    } else if (this.avatarFile && !isCreate) {
      op = this.userService.updateWithFile(this.userForm.id!, this.avatarFile, payload);
    } else if (isCreate) {
      op = this.userService.create(payload as any);
    } else {
      op = this.userService.update(this.userForm.id!, payload);
    }

    op.subscribe({
      next: () => {
        this.saving = false;
        this.userForm = null;
        this.avatarFile = null;
        this.avatarPreviewUrl = null;
        this.loadPage(this.page);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('[AdminUsers] save user:', err);
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  toggleStatus(u: User): void {
    const newStatus = u.status === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE';
    this.userService.update(u.id, { status: newStatus }).subscribe({
      next: () => {
        this.loadPage(this.page);
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[AdminUsers] toggle status:', err),
    });
  }

  deleteUser(u: User): void {
    if (u.id === this.user?.id) return;
    if (!confirm(`Delete user "${u.name}"? This cannot be undone.`)) return;
    this.userService.delete(u.id).subscribe({
      next: () => {
        this.loadPage(this.page);
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('[AdminUsers] delete user:', err),
    });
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
