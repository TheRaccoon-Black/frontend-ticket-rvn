import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { SpinnerComponent } from '../../shared/components/spinner.component';
import { environment } from '../../../environments/environment';
import { User } from '../../core/models/user.model';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, SpinnerComponent],
  selector: 'app-profile',
  template: `
        <app-page-header title="My Profile" subtitle="Manage your account and profile details" variant="user" />

        @if (loading) {
          <app-spinner text="Loading profile…" />
        } @else if (user) {
          <div class="profile-grid">

            <!-- Account card -->
            <div class="profile-card">
              <div class="profile-card-avatar">
                @if (user.avatar) {
                  <img [src]="resolveUrl(user.avatar)" [alt]="user.name">
                } @else {
                  <div class="profile-card-avatar-fallback">{{ user.name?.charAt(0).toUpperCase() }}</div>
                }
              </div>
              <h3 class="profile-card-name">{{ user.name }}</h3>
              <p class="profile-card-email">{{ user.email }}</p>
              <div class="profile-card-meta">
                <div class="profile-card-meta-item">
                  <span class="profile-card-meta-label">Role</span>
                  <span class="profile-card-meta-value">{{ user.role }}</span>
                </div>
                <div class="profile-card-meta-item">
                  <span class="profile-card-meta-label">Status</span>
                  <span class="profile-card-meta-value">{{ user.status }}</span>
                </div>
              </div>
            </div>

            <!-- Edit form -->
            <div class="profile-form-card">
              <div class="profile-form-header">
                <h2 class="profile-form-title">Edit Profile</h2>
                <p class="profile-form-sub">Update your name and avatar</p>
              </div>

              <form (ngSubmit)="saveProfile()" #f="ngForm">
                <div class="profile-field">
                  <label class="profile-label" for="name">Full Name</label>
                  <input class="profile-input" type="text" id="name" name="name"
                    [(ngModel)]="editForm.name" placeholder="Your name" required>
                </div>

                <div class="profile-field">
                  <label class="profile-label">Avatar</label>
                  @if (avatarUrl) {
                    <div class="profile-avatar-preview">
                      <img [src]="avatarUrl" alt="Avatar preview">
                      <button type="button" class="profile-avatar-remove" (click)="removeAvatar()">Remove</button>
                    </div>
                  }
                  <div class="profile-avatar-upload">
                    <input type="file" id="avatar" accept="image/*" (change)="onAvatarChange($event)">
                    <span class="profile-avatar-hint">JPG, PNG, or GIF — max 5 MB</span>
                  </div>
                </div>

                <div class="profile-field-actions">
                  <button type="submit" class="user-btn user-btn--primary" [disabled]="!f.valid || saving || uploadBusy">
                    {{ saving || uploadBusy ? 'Saving…' : 'Save Changes' }}
                  </button>
                </div>
              </form>

              @if (message) {
                <div class="profile-toast">{{ message }}</div>
              }
            </div>

          </div>
        }
  `,
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  loading = true;
  saving = false;
  uploadBusy = false;
  message = '';
  editForm = { name: '' };
  avatarFile: File | null = null;
  private avatarObjectUrl = '';

  private userService = inject(UserService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  get avatarUrl(): string {
    if (this.avatarFile && this.avatarObjectUrl) return this.avatarObjectUrl;
    return this.user?.avatar ? this.resolveUrl(this.user.avatar) : '';
  }

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    if (this.user) this.editForm.name = this.user.name;

    this.authService.me().subscribe({
      next: (res: any) => {
        const u = res?.data?.user ?? res?.user ?? res;
        if (u && this.authService.hasToken()) {
          this.user = u;
          this.editForm.name = u.name;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  resolveUrl(url: string | null): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${environment.apiBaseUrl.replace(/\/api$/, '')}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  onAvatarChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      if (this.avatarObjectUrl) URL.revokeObjectURL(this.avatarObjectUrl);
      this.avatarFile = file;
      this.avatarObjectUrl = URL.createObjectURL(file);
      this.cdr.detectChanges();
    }
  }

  removeAvatar(): void {
    if (this.avatarObjectUrl) URL.revokeObjectURL(this.avatarObjectUrl);
    this.avatarFile = null;
    this.avatarObjectUrl = '';
    this.cdr.detectChanges();
  }

  saveProfile(): void {
    if (!this.user) return;
    this.saving = true;
    this.message = '';

    const finish = (u: User) => {
      this.user = u;
      this.saving = false;
      if (this.avatarFile) {
        this.message = 'Profile updated! Avatar will appear after a moment.';
        this.removeAvatar();
      } else {
        this.message = 'Profile updated successfully!';
      }
      this.cdr.detectChanges();
      setTimeout(() => { this.message = ''; this.cdr.detectChanges(); }, 3000);
    };

    const fail = () => {
      this.saving = false;
      this.message = 'Failed to update profile. Please try again.';
      this.cdr.detectChanges();
    };

    if (this.avatarFile) {
      this.uploadBusy = true;
      this.userService.updateWithFile(this.user.id, this.avatarFile, { name: this.editForm.name }).subscribe({
        next: (res: any) => {
          this.uploadBusy = false;
          const u = res?.data ?? res;
          if (u) {
            if (!this.avatarFile) this.user = u;
            finish(u);
          } else fail();
        },
        error: (err) => {
          this.uploadBusy = false;
          console.error('[PROFILE] avatar upload error:', err);
          fail();
        },
      });
    } else {
      this.userService.updateMe({ name: this.editForm.name }).subscribe({
        next: (u: User) => finish(u),
        error: (err) => {
          console.error('[PROFILE] update error:', err);
          fail();
        },
      });
    }
  }
}
