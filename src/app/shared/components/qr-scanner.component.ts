import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  NgZone,
  NO_ERRORS_SCHEMA,
  OnDestroy,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import jsQR from 'jsqr';
import { ModalShellComponent } from './modal-shell.component';

@Component({
  standalone: true,
  imports: [CommonModule, ModalShellComponent],
  schemas: [NO_ERRORS_SCHEMA],
  selector: 'app-qr-scanner',
  template: `
    <app-modal-shell title="Scan Ticket QR" (close)="close()">
      <ng-container [modalBody]>
        <div class="qr-scan-stage">
          <video #video class="qr-scan-video" playsinline muted autoplay></video>
          @if (starting()) {
            <div class="qr-scan-overlay">Starting camera…</div>
          } @else if (!error()) {
            <div class="qr-scan-frame" aria-hidden="true"></div>
          }
        </div>
        @if (error(); as e) {
          <p class="qr-scan-error">{{ e }}</p>
        } @else if (!starting()) {
          <p class="qr-scan-hint">Point the camera at the QR code on the ticket.</p>
        }
      </ng-container>
      <ng-container [modalFooter]>
        <button class="app-btn app-btn--ghost" (click)="close()">Cancel</button>
      </ng-container>
    </app-modal-shell>
  `,
  styles: `
    .qr-scan-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      background: #111827;
      border-radius: 4px;
      overflow: hidden;
    }

    .qr-scan-video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .qr-scan-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 0.8125rem;
      background: rgba(17, 24, 39, 0.75);
    }

    .qr-scan-frame {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 58%;
      aspect-ratio: 1;
      transform: translate(-50%, -50%);
      border: 2px solid rgba(255, 255, 255, 0.9);
      border-radius: 6px;
      box-shadow: 0 0 0 999px rgba(17, 24, 39, 0.35);
      pointer-events: none;
    }

    .qr-scan-hint {
      margin: 0.75rem 0 0;
      font-size: 0.75rem;
      color: var(--ink-muted);
      text-align: center;
    }

    .qr-scan-error {
      margin: 0.75rem 0 0;
      padding: 0.625rem 0.75rem;
      font-size: 0.8125rem;
      color: #991b1b;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 3px;
    }
  `,
})
export class QrScannerComponent implements AfterViewInit, OnDestroy {
  @Output() scanned = new EventEmitter<string>();
  @Output() closed = new EventEmitter<void>();

  @ViewChild('video') private videoRef?: ElementRef<HTMLVideoElement>;

  starting = signal(true);
  error = signal<string | null>(null);

  private zone = inject(NgZone);
  private stream: MediaStream | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private rafId: number | null = null;
  private active = false;
  private destroyed = false;

  ngAfterViewInit(): void {
    this.start();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stop();
  }

  close(): void {
    this.stop();
    this.closed.emit();
  }

  private async start(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.starting.set(false);
      this.error.set('Camera is not available in this browser context. Use HTTPS or localhost to enable the camera.');
      return;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (this.destroyed) {
        this.stop();
        return;
      }
      const video = this.videoRef?.nativeElement;
      if (!video) {
        this.stop();
        return;
      }
      video.srcObject = this.stream;
      await video.play();
      this.starting.set(false);
      this.active = true;
      this.zone.runOutsideAngular(() => {
        this.rafId = requestAnimationFrame(this.tick);
      });
    } catch (e: any) {
      this.starting.set(false);
      this.error.set(this.describeError(e));
    }
  }

  private describeError(e: any): string {
    switch (e?.name) {
      case 'NotAllowedError':
      case 'SecurityError':
        return 'Camera permission was denied. Allow camera access in your browser and try again.';
      case 'NotFoundError':
      case 'OverconstrainedError':
        return 'No camera was found on this device.';
      case 'NotReadableError':
        return 'The camera is already in use by another application.';
      default:
        return 'Could not start the camera. Please try again.';
    }
  }

  private tick = (): void => {
    if (!this.active) return;
    const video = this.videoRef?.nativeElement;
    if (video && video.readyState >= video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
      if (!this.canvas) {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
      }
      const maxDim = 640;
      const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
      const w = Math.max(1, Math.round(video.videoWidth * scale));
      const h = Math.max(1, Math.round(video.videoHeight * scale));
      if (this.canvas.width !== w) this.canvas.width = w;
      if (this.canvas.height !== h) this.canvas.height = h;
      if (this.ctx) {
        this.ctx.drawImage(video, 0, 0, w, h);
        const image = this.ctx.getImageData(0, 0, w, h);
        const result = jsQR(image.data, w, h, { inversionAttempts: 'attemptBoth' });
        if (result?.data) {
          const code = result.data.trim();
          if (code) {
            this.zone.run(() => {
              this.stop();
              this.scanned.emit(code);
            });
            return;
          }
        }
      }
    }
    this.rafId = requestAnimationFrame(this.tick);
  };

  private stop(): void {
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    const video = this.videoRef?.nativeElement;
    if (video) {
      video.srcObject = null;
    }
  }
}
