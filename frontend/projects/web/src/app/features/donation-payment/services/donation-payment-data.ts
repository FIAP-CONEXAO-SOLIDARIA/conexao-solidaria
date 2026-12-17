import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service, Signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { apiUrl } from '../../../core/config/api-url';
import { CardPaymentRequest, DonationDetails } from '../../../core/models/donations.model';

/** Chamadas da tela de pagamento: a doação (consultada por polling) e o pagamento com cartão. */
@Service()
export class DonationPaymentData {
  private readonly http = inject(HttpClient);

  /** `GET /donations/{id}`. Refaz a chamada quando o id muda; `reload()` faz o polling. */
  donation(id: Signal<string>): HttpResourceRef<DonationDetails | undefined> {
    return httpResource<DonationDetails>(() => apiUrl(`/donations/${encodeURIComponent(id())}`));
  }

  /** `POST /donations/{id}/card-payment` com o token do gateway, respondido com `202 Accepted`. */
  payWithCard(donationId: string, body: CardPaymentRequest): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(
        apiUrl(`/donations/${encodeURIComponent(donationId)}/card-payment`),
        body,
      ),
    );
  }
}
