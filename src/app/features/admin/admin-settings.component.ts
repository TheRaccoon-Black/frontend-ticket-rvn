import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyService, Company, Service } from '../../core/services/company.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { environment } from '../../../environments/environment';

interface SocialLink {
  key: string;
  url: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  selector: 'app-admin-settings',
  template: `
        <app-page-header title="Settings" subtitle="Manage company profile, social links &amp; services" variant="admin" />

        @if (loading) {
          <div class="app-spinner"></div>
        } @else {

          <div class="settings-layout">

            <!-- Left column: Company profile form -->
            <div class="settings-col-main">

              <!-- Company Profile -->
              <div class="settings-card">
                <div class="settings-card-head">
                  <span class="settings-card-label">Company Profile</span>
                </div>
                <div class="settings-card-body">

                  <div class="settings-field-row">
                    <div class="settings-field">
                      <label class="admin-form-label">Company Name</label>
                      <input type="text" class="admin-form-input" [(ngModel)]="company.name" placeholder="PT ...">
                    </div>
                    <div class="settings-field">
                      <label class="admin-form-label">Tagline</label>
                      <input type="text" class="admin-form-input" [(ngModel)]="company.tagline" placeholder="We make ticketing simple">
                    </div>
                  </div>

                  <div class="settings-field">
                    <label class="admin-form-label">About</label>
                    <textarea class="admin-form-input" rows="3" [(ngModel)]="company.about" placeholder="Brief company description..."></textarea>
                  </div>

                  <div class="settings-field-row">
                    <div class="settings-field">
                      <label class="admin-form-label">Phone</label>
                      <input type="text" class="admin-form-input" [(ngModel)]="company.phone" placeholder="+62 ...">
                    </div>
                    <div class="settings-field">
                      <label class="admin-form-label">Email</label>
                      <input type="email" class="admin-form-input" [(ngModel)]="company.email" placeholder="hello@...">
                    </div>
                  </div>

                  <div class="settings-field-row">
                    <div class="settings-field">
                      <label class="admin-form-label">Website</label>
                      <input type="text" class="admin-form-input" [(ngModel)]="company.website" placeholder="https://...">
                    </div>
                    <div class="settings-field">
                      <label class="admin-form-label">Address</label>
                      <input type="text" class="admin-form-input" [(ngModel)]="company.address" placeholder="City, Region">
                    </div>
                  </div>

                  <div class="settings-field-row">
                    <div class="settings-field">
                      <label class="admin-form-label">Mission</label>
                      <textarea class="admin-form-input" rows="2" [(ngModel)]="company.mission"></textarea>
                    </div>
                    <div class="settings-field">
                      <label class="admin-form-label">Vision</label>
                      <textarea class="admin-form-input" rows="2" [(ngModel)]="company.vision"></textarea>
                    </div>
                  </div>

                  <!-- Logo -->
                  <div class="settings-field">
                    <label class="admin-form-label">Logo</label>
                    <div class="settings-logo-area">
                      @if (company.logo) {
                        <div class="settings-logo-box">
                          <img [src]="resolveUrl(company.logo)" alt="Logo">
                          <button class="settings-logo-remove" (click)="removeLogo()" title="Remove logo">✕</button>
                        </div>
                      } @else {
                        <div class="settings-logo-box settings-logo-box--empty">
                          <span>No logo</span>
                        </div>
                      }
                      <label class="settings-logo-btn">
                        <input type="file" accept="image/*" (change)="onLogoFileSelected($event)" hidden>
                        {{ logoFile ? logoFile.name : 'Upload logo' }}
                      </label>
                    </div>
                  </div>

                  <!-- Hero Image -->
                  <div class="settings-field">
                    <label class="admin-form-label">Hero Image <span class="admin-form-hint">(landing page hero)</span></label>
                    <div class="settings-logo-area">
                      @if (company.heroImage) {
                        <div class="settings-logo-box">
                          <img [src]="resolveUrl(company.heroImage)" alt="Hero image">
                          <button class="settings-logo-remove" (click)="removeHeroImage()" title="Remove hero image">✕</button>
                        </div>
                      } @else {
                        <div class="settings-logo-box settings-logo-box--empty">
                          <span>No hero image</span>
                        </div>
                      }
                      <label class="settings-logo-btn">
                        <input type="file" accept="image/*" (change)="onHeroImageFileSelected($event)" hidden>
                        {{ heroImageFile ? heroImageFile.name : 'Upload hero image' }}
                      </label>
                    </div>
                  </div>

                </div>
              </div>

              <!-- Social Links -->
              <div class="settings-card">
                <div class="settings-card-head">
                  <span class="settings-card-label">Social Links</span>
                  <span class="settings-card-hint">Display in footer &amp; profile</span>
                </div>
                <div class="settings-card-body">
                  @for (link of socialLinks; track $index; let last = $last) {
                    <div class="social-row">
                      <input type="text" class="admin-form-input social-key"
                        [ngModel]="link.key" (ngModelChange)="link.key = $event"
                        placeholder="platform" maxlength="20" aria-label="Social platform">
                      <input type="url" class="admin-form-input"
                        [ngModel]="link.url" (ngModelChange)="link.url = $event"
                        placeholder="https://..." aria-label="Social URL">
                      <button class="social-remove" (click)="removeSocialLink($index)" title="Remove">
                        <span aria-hidden="true">✕</span>
                      </button>
                    </div>
                  }
                  <button class="app-btn app-btn--ghost social-add" (click)="addSocialLink()">
                    <span aria-hidden="true">+</span> Add social link
                  </button>
                </div>
              </div>

            </div>

            <!-- Right column: Save + Services -->
            <div class="settings-col-side">

              <!-- Save -->
              <div class="settings-card settings-save-card">
                <div class="settings-card-body">
                  <button class="settings-save-btn" (click)="save()" [disabled]="saving">
                    @if (saving) {
                      <span class="app-spinner app-spinner--sm" aria-hidden="true"></span>
                    } @else {
                      <span aria-hidden="true">✓</span>
                    }
                    {{ saving ? 'Saving…' : 'Save all settings' }}
                  </button>

                  @if (saveMsg) {
                    <div class="settings-toast settings-toast--ok">
                      <span aria-hidden="true">✓</span> {{ saveMsg }}
                    </div>
                  }
                  @if (saveError) {
                    <div class="settings-toast settings-toast--err">
                      <span aria-hidden="true">⚠</span> {{ saveError }}
                    </div>
                  }
                </div>
              </div>

              <!-- Services (read-only) -->
              <div class="settings-card">
                <div class="settings-card-head">
                  <span class="settings-card-label">Registered Services</span>
                </div>
                <div class="settings-card-body">
                  @if (services.length === 0) {
                    <div class="admin-empty">No services registered yet.</div>
                  } @else {
                    <ul class="svc-list">
                      @for (s of services; track s.id) {
                        <li class="svc-item">
                          @if (s.icon) {
                            <img class="svc-icon" [src]="resolveUrl(s.icon)" alt="">
                          }
                          <div class="svc-info">
                            <span class="svc-name">{{ s.name }}</span>
                            <span class="svc-slug mono">{{ s.slug }}</span>
                          </div>
                        </li>
                      }
                    </ul>
                  }
                </div>
              </div>

            </div>

          </div>

        }

  `,
})
export class AdminSettingsComponent implements OnInit {
  loading = true;
  saving = false;
  saveMsg = '';
  saveError = '';

  company: Partial<Company> = {};
  logoFile: File | null = null;
  heroImageFile: File | null = null;
  socialLinks: SocialLink[] = [];
  services: Service[] = [];

  private companyService = inject(CompanyService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.companyService.get().subscribe({
      next: ({ company: c, services: svcs }) => {
        if (c) {
          this.company = { ...c };
          if (c.socialLinks && typeof c.socialLinks === 'object') {
            Object.entries(c.socialLinks).forEach(([key, url]) => {
              this.socialLinks.push({ key, url: String(url) });
            });
          }
        }
        this.services = svcs || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onLogoFileSelected(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    this.logoFile = input.files?.[0] || null;
    this.cdr.detectChanges();
  }

  removeLogo(): void {
    this.company.logo = null;
    this.logoFile = null;
  }

  onHeroImageFileSelected(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    this.heroImageFile = input.files?.[0] || null;
    this.cdr.detectChanges();
  }

  removeHeroImage(): void {
    this.company.heroImage = null;
    this.heroImageFile = null;
  }

  addSocialLink(): void {
    this.socialLinks.push({ key: '', url: '' });
  }

  removeSocialLink(index: number): void {
    this.socialLinks.splice(index, 1);
  }

  save(): void {
    this.saving = true;
    this.saveMsg = '';
    this.saveError = '';
    this.cdr.detectChanges();

    const socialLinksObj: Record<string, string> = {};
    this.socialLinks.forEach(l => {
      if (l.key.trim() && l.url.trim()) socialLinksObj[l.key.trim()] = l.url.trim();
    });

    const fd = new FormData();
    const c = this.company;
    if (c.name)     fd.append('name', c.name);
    if (c.tagline)  fd.append('tagline', c.tagline);
    if (c.about)    fd.append('about', c.about);
    if (c.phone)    fd.append('phone', c.phone);
    if (c.email)    fd.append('email', c.email);
    if (c.website)  fd.append('website', c.website);
    if (c.address)  fd.append('address', c.address);
    if (c.mission)  fd.append('mission', c.mission);
    if (c.vision)   fd.append('vision', c.vision);
    if (Object.keys(socialLinksObj).length > 0) {
      fd.append('socialLinks', JSON.stringify(socialLinksObj));
    }
    if (this.logoFile) fd.append('logo', this.logoFile);
    if (this.company.logo === null && !this.logoFile) {
      // explicitly clear logo
      fd.append('logo', '');
    }
    if (this.heroImageFile) fd.append('heroImage', this.heroImageFile);
    if (this.company.heroImage === null && !this.heroImageFile) {
      // explicitly clear hero image
      fd.append('heroImage', '');
    }

    this.companyService.adminUpdate(fd).subscribe({
      next: (updated: Company) => {
        this.company = { ...updated };
        this.logoFile = null;
        this.heroImageFile = null;
        this.saving = false;
        this.saveMsg = 'Settings saved successfully.';
        setTimeout(() => { this.saveMsg = ''; }, 4000);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.saving = false;
        const msg = err?.error?.error?.message || err?.error?.message || 'Failed to save settings.';
        this.saveError = msg;
        setTimeout(() => { this.saveError = ''; }, 5000);
        this.cdr.detectChanges();
      },
    });
  }

  resolveUrl(path: string | null): string {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    return environment.uploadBaseUrl + path;
  }
}
