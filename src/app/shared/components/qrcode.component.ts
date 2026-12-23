import { Component, Input, OnChanges, OnInit, SimpleChanges, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// The `qrcode` package's `browser` field maps lib/index.js -> lib/browser.js,
// but @angular/build (esbuild) bundles the CJS server entry, whose
// toString/toDataURL path goes through PNG/canvas renderers that need Node
// `buffer`/DOM — throwing "You need to specify a canvas element" in the
// browser. Import the browser entry directly; its `toString` renders SVG
// with zero DOM/canvas dependency and is fully synchronous.
import QRCode from 'qrcode/lib/browser.js';

@Component({
  standalone: true,
  imports: [],
  selector: 'app-qrcode',
  template: `
    <div
      class="app-qrcode"
      [style.width]="size + 'px'"
      [style.height]="size + 'px'"
      [innerHTML]="svg"
    ></div>
  `,
})
export class QrCodeComponent implements OnInit, OnChanges {
  @Input() data: string | null = null;
  @Input() size = 128;

  private sanitizer = inject(DomSanitizer);
  svg: SafeHtml = '';

  private setSvg(markup: string): void {
    // QRCode.toString emits inline <svg>; [innerHTML] would strip it unless bypassed.
    this.svg = this.sanitizer.bypassSecurityTrustHtml(markup);
  }

  private render(): void {
    if (!this.data) {
      this.setSvg('');
      return;
    }
    try {
      const result = QRCode.toString(
        this.data,
        {
          type: 'svg',
          width: this.size,
          margin: 1,
          color: { dark: '#111827', light: '#ffffff' },
        },
        (err, svgStr) => {
          this.setSvg(err ? '' : svgStr);
        },
      );
      if (typeof result === 'string') this.setSvg(result);
    } catch (e) {
      console.error('[QRCode] render failed:', e);
      this.setSvg('');
    }
  }

  ngOnInit(): void {
    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['size']) this.render();
  }
}
