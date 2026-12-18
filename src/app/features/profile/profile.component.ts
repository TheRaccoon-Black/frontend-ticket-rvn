import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/user.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, StatusBadgeComponent],
  selector: 'app-profile',
  template: `
    <div class="container py-4">
      <div class="row g-4">
        <div class="col-md-4">
          <div class="card shadow-sm">
            <div class="card-body text-center">
              @if (user) {
                @if (user.avatar) {
                  <img [src]="user.avatar" [alt]="user.name" class="rounded-circle mb-3" style="width:80px;height:80px;object-fit:cover;">
                } @else {
                  <div class="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                       style="width:80px;height:80px;font-size:2rem;">{{ user.name?.[0] | uppercase }}</div>
                }
                <h5 class="mb-1">{{ user.name }}</h5>
                <p class="text-muted small mb-2">{{ user.email }}</p>
                <app-status-badge [status]="user.status"></app-status-badge>
                <p class="text-muted small mt-3">Role: <strong>{{ user.role }}</strong></p>
              }
            </div>
          </div>
        </div>
        <div class="col-md-8">
          <div class="card shadow-sm">
            <div class="card-header"><h5 class="mb-0">Edit Profile</h5></div>
            <div class="card-body">
              @if (user) {
                <form (ngSubmit)="saveProfile()" #f="ngForm">
                  <div class="mb-3">
                    <label class="form-label">Full Name</label>
                    <input type="text" class="form-control" name="name" [(ngModel)]="editForm.name" required>
                  </div>
                  <div class="mb-3">
                    <label class="form-label">Avatar URL</label>
                    <input type="text" class="form-control" name="avatar" [(ngModel)]="editForm.avatar">
                  </div>
                  <button type="submit" class="btn btn-primary" [disabled]="!f.valid">Save Changes</button>
                </form>
              }
            </div>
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
      next: (u) => {
        this.user = u;
      },
    });
  }
}
