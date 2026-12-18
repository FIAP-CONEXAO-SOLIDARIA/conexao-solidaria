import { Component, computed, effect, input, model, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCloudUpload } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';

/** Tipos aceitos para a imagem de capa (decisão de 2026-12-02: JPG, PNG ou WebP). */
export const IMAGE_UPLOAD_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
/** Tamanho máximo: 5 MB. */
export const IMAGE_UPLOAD_MAX_BYTES = 5 * 1024 * 1024;

let nextId = 0;

/**
 * Escolha de uma imagem (ex.: capa da campanha), por clique ou arrastando o arquivo.
 * Confere tipo e tamanho no navegador e mostra a prévia; quem usa faz o upload ao salvar.
 *
 * ```html
 * <cs-image-upload label="Imagem de capa" [(file)]="cover" />
 * ```
 */
@Component({
  selector: 'cs-image-upload',
  imports: [NgIcon, HlmButton],
  providers: [provideIcons({ lucideCloudUpload })],
  host: { class: 'block' },
  template: `
    @if (previewUrl(); as url) {
      <div
        class="border-border rounded-card flex flex-col gap-4 border p-4 sm:flex-row sm:items-center"
      >
        <img
          [src]="url"
          [alt]="label() + ' escolhida'"
          class="bg-secondary aspect-[16/10] w-full rounded-lg object-cover sm:w-48"
        />
        <div class="min-w-0 flex-1">
          <p class="truncate text-[15px] font-medium">{{ fileName() }}</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <button hlmBtn variant="secondary" size="sm" type="button" (click)="picker.click()">
              Trocar imagem
            </button>
            <button hlmBtn variant="ghost" size="sm" type="button" (click)="remove()">
              Remover
            </button>
          </div>
        </div>
      </div>
    } @else {
      <label
        [for]="id"
        class="border-border hover:border-foreground has-[:focus-visible]:outline-ring rounded-card flex cursor-pointer flex-col items-center border-2 border-dashed px-6 py-10 text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
        [class.border-foreground]="dragging()"
        [class.bg-secondary]="dragging()"
        (dragover)="onDragOver($event)"
        (dragleave)="dragging.set(false)"
        (drop)="onDrop($event)"
      >
        <ng-icon
          name="lucideCloudUpload"
          size="28"
          aria-hidden="true"
          class="text-muted-foreground"
        />
        <span class="mt-3 text-[15px] font-semibold">Arraste uma imagem ou escolha um arquivo</span>
        <span class="text-muted-foreground mt-1 text-[13px]">JPG, PNG ou WebP, até 5 MB</span>
      </label>
    }

    <input
      #picker
      type="file"
      class="sr-only"
      [id]="id"
      [accept]="accept"
      [attr.aria-label]="label()"
      [attr.tabindex]="previewUrl() ? -1 : null"
      [attr.aria-describedby]="error() ? id + '-error' : null"
      [attr.aria-invalid]="error() ? true : null"
      (change)="onPick($event)"
    />
    @if (error(); as message) {
      <p [id]="id + '-error'" role="alert" class="text-destructive mt-2 text-sm">{{ message }}</p>
    }
  `,
})
export class ImageUpload {
  /** Nome do campo para leitor de tela (ex.: "Imagem de capa"). */
  readonly label = input('Imagem');
  /** Arquivo escolhido (só chega aqui se o tipo e o tamanho forem válidos). */
  readonly file = model<File | null>(null);
  /** Imagem que já existe (ex.: na edição), mostrada enquanto nenhum arquivo novo é escolhido. */
  readonly currentUrl = model<string | null>(null);

  protected readonly id = `cs-image-upload-${nextId++}`;
  protected readonly accept = IMAGE_UPLOAD_TYPES.join(',');
  protected readonly error = signal<string | null>(null);
  protected readonly dragging = signal(false);
  private readonly objectUrl = signal<string | null>(null);

  protected readonly previewUrl = computed(() => this.objectUrl() ?? this.currentUrl());
  protected readonly fileName = computed(() => this.file()?.name ?? 'Imagem atual');

  constructor() {
    // Prévia do arquivo escolhido; a URL temporária é liberada quando o arquivo muda.
    effect((onCleanup) => {
      const file = this.file();
      if (!file || typeof URL.createObjectURL !== 'function') {
        this.objectUrl.set(null);
        return;
      }
      const url = URL.createObjectURL(file);
      this.objectUrl.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }

  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.choose(input.files?.[0] ?? null);
    // Permite escolher o mesmo arquivo de novo depois de remover.
    input.value = '';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.choose(event.dataTransfer?.files?.[0] ?? null);
  }

  protected remove(): void {
    this.file.set(null);
    this.currentUrl.set(null);
    this.error.set(null);
  }

  private choose(file: File | null): void {
    if (!file) {
      return;
    }
    const problem = imageUploadProblem(file);
    this.error.set(problem);
    if (!problem) {
      this.file.set(file);
    }
  }
}

/** Mensagem de erro para um arquivo fora das regras, ou `null` se ele serve. */
export function imageUploadProblem(file: Pick<File, 'type' | 'size'>): string | null {
  if (!(IMAGE_UPLOAD_TYPES as readonly string[]).includes(file.type)) {
    return 'Escolha uma imagem JPG, PNG ou WebP.';
  }
  return file.size > IMAGE_UPLOAD_MAX_BYTES ? 'A imagem passa de 5 MB. Escolha uma menor.' : null;
}
