import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DonationStatusBadge, formatBrl, formatDate } from '@cs/ui';
import { MyDonation, PaymentMethod } from '../../../core/models/donations.model';
import { donationNote } from '../utils/my-donations';

const METHOD_LABEL: Record<PaymentMethod, string> = { Pix: 'Pix', Card: 'Cartão' };

interface HistoryRow {
  donation: MyDonation;
  date: string;
  method: string;
  amount: string;
  note: string | null;
  pending: boolean;
}

/**
 * Histórico de doações: tabela no desktop e lista de cartões no celular (como no protótipo).
 * Pendente ganha o link "Continuar pagamento", que volta para a tela de pagamento.
 */
@Component({
  selector: 'cs-donation-history',
  imports: [RouterLink, DonationStatusBadge],
  host: { class: 'block' },
  template: `
    <div class="bg-card border-border rounded-card hidden overflow-hidden border md:block">
      <table class="w-full text-left">
        <caption class="sr-only">
          {{
            caption()
          }}
        </caption>
        <thead>
          <tr class="border-border text-muted-foreground border-b text-[13px]">
            <th scope="col" class="px-8 py-4 font-medium">Campanha</th>
            <th scope="col" class="px-4 py-4 font-medium">Data</th>
            <th scope="col" class="px-4 py-4 font-medium">Método</th>
            <th scope="col" class="px-4 py-4 font-medium">Status</th>
            <th scope="col" class="px-8 py-4 text-right font-medium">Valor</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.donation.id) {
            <tr class="border-border border-b last:border-b-0">
              <td class="px-8 py-5">
                <a
                  class="rounded-md text-[17px] hover:underline"
                  [routerLink]="['/campanhas', row.donation.campaignId]"
                  >{{ row.donation.campaignTitle }}</a
                >
                @if (row.note) {
                  <p class="text-muted-foreground mt-0.5 text-sm">
                    {{ row.note }}
                    @if (row.pending) {
                      ·
                      <a
                        class="text-primary rounded-md font-medium hover:underline"
                        [routerLink]="['/doacoes', row.donation.id, 'pagamento']"
                        >Continuar pagamento</a
                      >
                    }
                  </p>
                }
              </td>
              <td class="text-muted-foreground px-4 py-5 tabular-nums">{{ row.date }}</td>
              <td class="text-muted-foreground px-4 py-5">{{ row.method }}</td>
              <td class="px-4 py-5"><cs-donation-status [status]="row.donation.status" /></td>
              <td class="px-8 py-5 text-right font-semibold whitespace-nowrap tabular-nums">
                {{ row.amount }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <ul class="flex flex-col gap-3 md:hidden" [attr.aria-label]="caption()">
      @for (row of rows(); track row.donation.id) {
        <li class="bg-card border-border rounded-card border p-5">
          <div class="flex items-start justify-between gap-4">
            <a
              class="rounded-md text-[17px] font-medium hover:underline"
              [routerLink]="['/campanhas', row.donation.campaignId]"
              >{{ row.donation.campaignTitle }}</a
            >
            <span class="font-semibold whitespace-nowrap tabular-nums">{{ row.amount }}</span>
          </div>
          <div class="mt-2 flex items-center justify-between gap-4">
            <span class="text-muted-foreground text-sm tabular-nums"
              >{{ row.date }} · {{ row.method }}</span
            >
            <cs-donation-status [status]="row.donation.status" />
          </div>
          @if (row.note) {
            <p class="text-muted-foreground mt-3 text-sm">{{ row.note }}</p>
          }
          @if (row.pending) {
            <a
              class="text-primary mt-2 inline-block rounded-md text-sm font-medium hover:underline"
              [routerLink]="['/doacoes', row.donation.id, 'pagamento']"
              >Continuar pagamento</a
            >
          }
        </li>
      }
    </ul>
  `,
})
export class DonationHistory {
  readonly donations = input.required<readonly MyDonation[]>();
  /** Nome da lista para leitor de tela (ex.: "Doações pendentes"). */
  readonly caption = input('Histórico de doações');

  protected readonly rows = computed<HistoryRow[]>(() =>
    this.donations().map((donation) => ({
      donation,
      date: formatDate(donation.createdAt),
      method: METHOD_LABEL[donation.paymentMethod],
      amount: formatBrl(donation.amount),
      note: donationNote(donation),
      pending: donation.status === 'Pending',
    })),
  );
}
