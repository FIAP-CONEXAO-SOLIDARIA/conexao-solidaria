import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { ImageUpload, MoneyMask, parseMoneyInput } from '@cs/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { NewCampaignStatus } from '../../core/models/campaigns.model';
import { problemDetail } from '../../core/models/problem-details.model';
import { CampaignCreateData } from './services/campaign-create-data';
import {
  DESCRIPTION_MAX_LENGTH,
  endDateProblem,
  endOfDayIso,
  startOfDayIso,
  TITLE_MAX_LENGTH,
  todayInput,
} from './utils/campaign-form';

interface CampaignFormModel {
  title: string;
  description: string;
  /** Texto do campo com máscara (`15.000,00`). */
  financialGoal: string;
  /** `aaaa-mm-dd`, do campo de data. */
  startDate: string;
  endDate: string;
}

interface FieldState {
  touched(): boolean;
  errors(): readonly { message?: string }[];
}

/**
 * Nova campanha (`/gestao/campanhas/nova`, comando `CreateCampaign`): título, descrição, meta,
 * período, capa opcional e se nasce ativa ou inativa. Só para `GestorONG`.
 */
@Component({
  selector: 'cs-campaign-create',
  imports: [
    RouterLink,
    FormField,
    NgIcon,
    HlmButton,
    HlmFieldImports,
    HlmInput,
    MoneyMask,
    ImageUpload,
  ],
  providers: [provideIcons({ lucideChevronLeft })],
  templateUrl: './campaign-create.html',
})
export class CampaignCreate {
  private readonly data = inject(CampaignCreateData);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly titleMax = TITLE_MAX_LENGTH;
  protected readonly descriptionMax = DESCRIPTION_MAX_LENGTH;
  protected readonly today = todayInput();

  private readonly model = signal<CampaignFormModel>({
    title: '',
    description: '',
    financialGoal: '',
    startDate: this.today,
    endDate: '',
  });
  protected readonly campaignForm = form(this.model, (path) => {
    validate(path.title, ({ value }) => {
      const title = value().trim();
      if (!title) {
        return { kind: 'required', message: 'Informe o título.' };
      }
      return title.length > TITLE_MAX_LENGTH
        ? { kind: 'maxLength', message: `Use até ${TITLE_MAX_LENGTH} caracteres.` }
        : undefined;
    });
    validate(path.description, ({ value }) => {
      const description = value().trim();
      if (!description) {
        return { kind: 'required', message: 'Conte para o doador do que se trata a campanha.' };
      }
      return description.length > DESCRIPTION_MAX_LENGTH
        ? { kind: 'maxLength', message: `Use até ${DESCRIPTION_MAX_LENGTH} caracteres.` }
        : undefined;
    });
    validate(path.financialGoal, ({ value }) => {
      const goal = parseMoneyInput(value());
      return goal !== null && goal > 0
        ? undefined
        : { kind: 'min', message: 'A meta precisa ser maior que zero.' };
    });
    validate(path.startDate, ({ value }) =>
      value() ? undefined : { kind: 'required', message: 'Informe a data de início.' },
    );
    validate(path.endDate, ({ value, valueOf }) => {
      const message = endDateProblem(valueOf(path.startDate), value(), this.today);
      return message ? { kind: 'endDate', message } : undefined;
    });
  });

  /** Publicação: nasce ativa por padrão (decisão de 2026-12-02) ou fica guardada. */
  protected readonly status = signal<NewCampaignStatus>('Active');
  protected readonly publishOptions: { value: NewCampaignStatus; label: string; hint: string }[] = [
    {
      value: 'Active',
      label: 'Ativa',
      hint: 'Aparece no painel e aceita doações a partir do início.',
    },
    { value: 'Inactive', label: 'Inativa', hint: 'Fica guardada até você ativar.' },
  ];
  protected readonly cover = signal<File | null>(null);
  protected readonly submitError = signal<string | null>(null);

  protected readonly titleError = computed(() => visibleError(this.campaignForm.title()));
  protected readonly descriptionError = computed(() =>
    visibleError(this.campaignForm.description()),
  );
  protected readonly goalError = computed(() => visibleError(this.campaignForm.financialGoal()));
  protected readonly startError = computed(() => visibleError(this.campaignForm.startDate()));
  protected readonly endError = computed(() => visibleError(this.campaignForm.endDate()));
  protected readonly descriptionLength = computed(() => this.model().description.length);

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitError.set(null);
    if (this.campaignForm().invalid()) {
      // Leva o foco ao primeiro campo com erro, depois que as mensagens aparecem.
      afterNextRender(
        () => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
        { injector: this.injector },
      );
    }
    void submit(this.campaignForm, async () => {
      const value = this.model();
      try {
        const cover = this.cover();
        const coverImageUrl = cover ? await this.data.uploadCover(cover) : null;
        const created = await this.data.create({
          title: value.title.trim(),
          description: value.description.trim(),
          financialGoal: parseMoneyInput(value.financialGoal) ?? 0,
          startDate: startOfDayIso(value.startDate),
          endDate: endOfDayIso(value.endDate),
          status: this.status(),
          coverImageUrl,
        });
        await this.router.navigate(['/gestao/campanhas'], {
          state: { created: created.title, status: created.status },
        });
      } catch (error) {
        this.submitError.set(
          problemDetail(error, 'Não foi possível criar a campanha. Tente de novo.'),
        );
      }
      return undefined;
    });
  }
}

/** Erro do campo, só depois que a pessoa mexeu nele ou tentou enviar. */
function visibleError(state: FieldState): string | null {
  return state.touched() ? (state.errors()[0]?.message ?? null) : null;
}
