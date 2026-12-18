import preview from '../../.storybook/preview';
import { ImageUpload } from '../lib/image-upload/image-upload';

const meta = preview.meta({
  title: 'Componentes/Upload de imagem',
  component: ImageUpload,
  tags: ['autodocs'],
  args: { label: 'Imagem de capa' },
  render: (args) => ({
    props: args,
    template: `<cs-image-upload class="max-w-xl" [label]="label" [currentUrl]="currentUrl" />`,
  }),
});

/** Sem imagem: área para arrastar ou escolher o arquivo (JPG, PNG ou WebP, até 5 MB). */
export const SemImagem = meta.story({});

/** Edição com uma capa já salva: prévia com Trocar e Remover. */
export const ComImagem = meta.story({
  args: {
    currentUrl:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#d6e2e6"/></svg>',
      ),
  },
});
