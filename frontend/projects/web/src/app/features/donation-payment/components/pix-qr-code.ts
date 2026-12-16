import { Component, computed, input } from '@angular/core';
import { encode } from 'uqr';

/**
 * QR Code do Pix desenhado em SVG a partir do código "copia e cola".
 * Cada linha de módulos escuros vira um trecho de caminho, então o SVG fica leve e nítido.
 */
@Component({
  selector: 'cs-pix-qr-code',
  host: { class: 'block' },
  template: `
    <svg
      role="img"
      aria-label="QR Code do Pix"
      class="size-full"
      shape-rendering="crispEdges"
      [attr.viewBox]="viewBox()"
    >
      <path class="fill-foreground" [attr.d]="path()" />
    </svg>
  `,
})
export class PixQrCode {
  /** Código Pix copia e cola (BR Code). */
  readonly code = input.required<string>();

  private readonly qr = computed(() => encode(this.code(), { ecc: 'M', border: 0 }));
  protected readonly viewBox = computed(() => `0 0 ${this.qr().size} ${this.qr().size}`);
  protected readonly path = computed(() => {
    const segments: string[] = [];
    this.qr().data.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        if (!row[x]) {
          x++;
          continue;
        }
        const start = x;
        while (x < row.length && row[x]) {
          x++;
        }
        segments.push(`M${start} ${y}h${x - start}v1h-${x - start}z`);
      }
    });
    return segments.join('');
  });
}
