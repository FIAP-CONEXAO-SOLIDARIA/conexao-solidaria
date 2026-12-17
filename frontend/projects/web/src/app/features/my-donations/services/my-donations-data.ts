import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Service, Signal } from '@angular/core';
import { apiUrl } from '../../../core/config/api-url';
import { MyDonation } from '../../../core/models/donations.model';

/** Leitura das doações do doador logado (read model `MyDonations`). */
@Service()
export class MyDonationsData {
  /** `GET /donations`; com `enabled` falso (visitante), não chama a API. */
  donations(enabled: Signal<boolean>): HttpResourceRef<MyDonation[] | undefined> {
    return httpResource<MyDonation[]>(() => (enabled() ? apiUrl('/donations') : undefined));
  }
}
