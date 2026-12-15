import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { moduleMetadata } from '@storybook/angular-vite';
import { CpfMask, MoneyMask } from '../lib/mask/input-mask';
import preview from '../../.storybook/preview';

const meta = preview.meta({
  title: 'Componentes/Campo',
  decorators: [moduleMetadata({ imports: [HlmFieldImports, HlmInput, CpfMask, MoneyMask] })],
  parameters: { layout: 'padded' },
});

export const Texto = meta.story({
  render: () => ({
    template: `
      <hlm-field class="max-w-[440px]">
        <label hlmFieldLabel for="titulo">Título da campanha</label>
        <input hlmInput id="titulo" placeholder="Ex.: Reforma da brinquedoteca" />
        <p hlmFieldDescription>Aparece no Painel de Transparência.</p>
      </hlm-field>`,
  }),
});

/** CPF com máscara `000.000.000-00`. Pedido só na primeira doação. */
export const Cpf = meta.story({
  render: () => ({
    template: `
      <hlm-field class="max-w-[440px]">
        <label hlmFieldLabel for="cpf">CPF</label>
        <input hlmInput csCpfMask id="cpf" />
        <p hlmFieldDescription>Informado uma única vez. Para alterar, fale com a ONG.</p>
      </hlm-field>`,
  }),
});

/** Valor em reais; os dígitos entram pela direita. Mínimo de R$ 1,00. */
export const Valor = meta.story({
  render: () => ({
    template: `
      <hlm-field class="max-w-[440px]">
        <label hlmFieldLabel for="valor">Valor da doação</label>
        <div class="relative">
          <span aria-hidden="true" class="text-muted-foreground pointer-events-none absolute start-4 top-1/2 -translate-y-1/2">R$</span>
          <input hlmInput csMoneyMask id="valor" class="ps-11 tabular-nums" aria-describedby="valor-ajuda" />
        </div>
        <p hlmFieldDescription id="valor-ajuda">Mínimo de R$ 1,00.</p>
      </hlm-field>`,
  }),
});

/** Erro: borda e mensagem em vermelho (um dos dois usos permitidos do vermelho). */
export const ComErro = meta.story({
  render: () => ({
    template: `
      <hlm-field class="max-w-[440px]">
        <label hlmFieldLabel for="cpf-erro">CPF</label>
        <input hlmInput csCpfMask id="cpf-erro" value="123.456.789-00" [forceInvalid]="true" aria-invalid="true" aria-describedby="cpf-erro-msg" />
        <hlm-field-error id="cpf-erro-msg" forceShow>CPF inválido. Confira os números.</hlm-field-error>
      </hlm-field>`,
  }),
});
