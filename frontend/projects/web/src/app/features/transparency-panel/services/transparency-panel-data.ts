import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Service, Signal } from '@angular/core';
import { apiUrl } from '../../../core/config/api-url';
import {
  TransparencyPanelCampaign,
  TransparencyPanelScope,
  TransparencyPanelSummary,
} from '../../../core/models/campaigns.model';

/**
 * Leituras do Painel de Transparência (read model `ListTransparencyPanelCampaigns`).
 * Os métodos criam `httpResource`, então devem ser chamados num contexto de injeção
 * (ex.: inicialização de campo de um componente).
 */
@Service()
export class TransparencyPanelData {
  /**
   * Campanhas do painel no filtro dado. Refaz a chamada quando o filtro muda;
   * com `undefined`, não chama a API (ex.: aba ainda não aberta).
   */
  campaigns(
    scope: Signal<TransparencyPanelScope | undefined>,
  ): HttpResourceRef<TransparencyPanelCampaign[]> {
    return httpResource<TransparencyPanelCampaign[]>(
      () => {
        const value = scope();
        return value && { url: apiUrl('/campaigns/transparency-panel'), params: { scope: value } };
      },
      { defaultValue: [] },
    );
  }

  /** Números do topo do painel. */
  summary(): HttpResourceRef<TransparencyPanelSummary | undefined> {
    return httpResource<TransparencyPanelSummary>(() =>
      apiUrl('/campaigns/transparency-panel/summary'),
    );
  }
}
