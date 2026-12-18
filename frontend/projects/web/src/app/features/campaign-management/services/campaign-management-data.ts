import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { apiUrl } from '../../../core/config/api-url';
import {
  CampaignStatusAction,
  CloseCampaignRequest,
  ManagerCampaign,
} from '../../../core/models/campaigns.model';

/** Dados da gestão de campanhas (só `GestorONG`). */
@Service()
export class CampaignManagementData {
  private readonly http = inject(HttpClient);

  /** `GET /management/campaigns`: todas as campanhas, inclusive as inativas. */
  campaigns(): HttpResourceRef<ManagerCampaign[] | undefined> {
    return httpResource<ManagerCampaign[]>(() => apiUrl('/management/campaigns'));
  }

  /**
   * `POST /management/campaigns/{id}/{action}`. Concluir e cancelar levam o motivo no corpo.
   * Devolve a campanha atualizada.
   */
  changeStatus(
    id: string,
    action: CampaignStatusAction,
    reason?: string,
  ): Promise<ManagerCampaign> {
    const body: CloseCampaignRequest | null = reason === undefined ? null : { reason };
    return firstValueFrom(
      this.http.post<ManagerCampaign>(apiUrl(`/management/campaigns/${id}/${action}`), body),
    );
  }
}
