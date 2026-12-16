import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Service, Signal } from '@angular/core';
import { apiUrl } from '../../../core/config/api-url';
import { CampaignDetails } from '../../../core/models/campaigns.model';

/** Leitura do detalhe da campanha (read model `GetCampaignDetails`). */
@Service()
export class CampaignDetailData {
  /** Refaz a chamada quando o id muda. Chamar num contexto de injeção. */
  campaign(id: Signal<string>): HttpResourceRef<CampaignDetails | undefined> {
    return httpResource<CampaignDetails>(() => apiUrl(`/campaigns/${encodeURIComponent(id())}`));
  }
}
