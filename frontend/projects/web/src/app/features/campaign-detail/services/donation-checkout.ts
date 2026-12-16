import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service, Signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { apiUrl } from '../../../core/config/api-url';
import {
  DonationIntentAccepted,
  RegisterDonationIntentRequest,
} from '../../../core/models/donations.model';
import { DonorProfile, ProvideDonorCpfRequest } from '../../../core/models/donors.model';

/** Chamadas do painel de doação: perfil do doador, CPF da primeira doação e a intenção de doação. */
@Service()
export class DonationCheckout {
  private readonly http = inject(HttpClient);

  /** Perfil do doador logado; com `enabled` falso (visitante), não chama a API. */
  donorProfile(enabled: Signal<boolean>): HttpResourceRef<DonorProfile | undefined> {
    return httpResource<DonorProfile>(() => (enabled() ? apiUrl('/donors/me') : undefined));
  }

  /** Comando `ProvideDonorCpf` (`PUT /donors/me`). Só na primeira doação. */
  provideCpf(body: ProvideDonorCpfRequest): Promise<DonorProfile> {
    return firstValueFrom(this.http.put<DonorProfile>(apiUrl('/donors/me'), body));
  }

  /** Comando `RegisterDonationIntent` (`POST /donations`), respondido com `202 Accepted`. */
  registerIntent(body: RegisterDonationIntentRequest): Promise<DonationIntentAccepted> {
    return firstValueFrom(this.http.post<DonationIntentAccepted>(apiUrl('/donations'), body));
  }
}
