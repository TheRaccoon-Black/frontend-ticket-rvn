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
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
            @if (user) {
              @if (user.avatar) {
                <img [src]="user.avatar" [alt]="user.name" class="w-20 h-20 rounded-full object-cover mx-auto mb-4">
              } @else {
                <div class="w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center mx-auto mb-4 text-3xl font-bold">{{ user.name?.[0] | uppercase }}</div>
              }
              <h5 class="font-semibold text-gray-900 mb-1">{{ user.name }}</h5>
              <p class="text-sm text-gray-500 mb-3">{{ user.email }}</p>
              <div class="mb-3"><app-status-badge [status]="user.status"></app-status-badge></div>
              <p class="text-sm text-gray-500 mt-4">Role: <strong class="text-gray-700">{{ user.role }}</strong></p>
            }
          </div>
        </div>
        <div class="lg:col-span-2">
          <div class="bg-white rounded-xl shadow-sm border border-gray-100">
            <div class="px-6 py-4 border-b border-gray-100">
              <h5 class="font-semibold text-gray-900">Edit Profile</h5>
            </div>
            <div class="p-6">
              @if (user) {
                <form (ngSubmit)="saveProfile()" #f="ngForm" class="space-y-4 max-w-md">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input type="text" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" name="name" [(ngModel)]="editForm.name" required>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Avatar URL</label>
                    <input type="text" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" name="avatar" [(ngModel)]="editForm.avatar">
                  </div>
                  <button type="submit" class="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" [disabled]="!f.valid">Save Changes</button>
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
