import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { apiUrl } from '../../../core/config/api-url';
import {
  CoverImageUploaded,
  CreateCampaignRequest,
  ManagerCampaign,
} from '../../../core/models/campaigns.model';

/** Criação de campanha pela gestão (só `GestorONG`). */
@Service()
export class CampaignCreateData {
  private readonly http = inject(HttpClient);

  /** `POST /management/cover-images` (multipart, campo `file`): devolve a URL da imagem. */
  async uploadCover(file: File): Promise<string> {
    const body = new FormData();
    body.append('file', file);
    const uploaded = await firstValueFrom(
      this.http.post<CoverImageUploaded>(apiUrl('/management/cover-images'), body),
    );
    return uploaded.url;
  }

  /** `POST /management/campaigns` (comando `CreateCampaign`): `201` com a campanha criada. */
  create(request: CreateCampaignRequest): Promise<ManagerCampaign> {
    return firstValueFrom(
      this.http.post<ManagerCampaign>(apiUrl('/management/campaigns'), request),
    );
  }
}
