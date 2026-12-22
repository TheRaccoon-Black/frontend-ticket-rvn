import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/user.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent],
  selector: 'app-profile',
  template: `
    <div class="app-page">

      <!-- Top nav bar -->
      <div class="app-page-header" style="margin-bottom:2rem">
        <a routerLink="/" class="event-back" style="margin-bottom:0">← Back to Home</a>
      </div>

      <div class="app-grid-2" style="align-items:start">

        <!-- Profile card -->
        <div class="profile-card">
          @if (user) {
            @if (user.avatar) {
              <img [src]="user.avatar" [alt]="user.name" class="profile-avatar">
            } @else {
              <div class="profile-avatar profile-avatar--initials">{{ user.name?.[0] | uppercase }}</div>
            }
            <h3 class="profile-name">{{ user.name }}</h3>
            <p class="profile-email">{{ user.email }}</p>
            <app-status-badge [status]="user.status"></app-status-badge>
            <p class="profile-meta">Role: <strong>{{ user.role }}</strong></p>
          }
        </div>

        <!-- Edit form -->
        <div class="app-card">
          <div class="app-card-header">
            <h3 class="app-card-title">Edit Profile</h3>
          </div>
          <div class="app-card-body">
            @if (user) {
              <form (ngSubmit)="saveProfile()" #f="ngForm" style="max-width:20rem">
                <div class="app-field">
                  <label for="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    [(ngModel)]="editForm.name"
                    placeholder="Your name"
                    required>
                </div>
                <div class="app-field">
                  <label for="avatar">Avatar URL</label>
                  <input
                    id="avatar"
                    type="text"
                    name="avatar"
                    [(ngModel)]="editForm.avatar"
                    placeholder="https://...">
                </div>
                <button
                  type="submit"
                  class="app-btn app-btn--primary"
                  [disabled]="!f.valid"
                  style="width:100%"
                >
                  Save Changes
                </button>
              </form>
            }
          </div>
        </div>

      </div>
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  editForm: { name: string; avatar: string } = { name: '', avatar: '' };

  private userService = inject(UserService);

  ngOnInit(): void {
    this.userService.me().subscribe({
      next: (u) => {
        this.user = u;
        this.editForm = { name: u.name, avatar: u.avatar || '' };
      },
    });
  }

  saveProfile(): void {
    if (!this.user) return;
    const update: any = { name: this.editForm.name };
    if (this.editForm.avatar !== (this.user.avatar || '')) {
      update.avatar = this.editForm.avatar;
    }
    this.userService.updateMe(update as any).subscribe({
      next: (u) => { this.user = u; },
    });
  }
}
