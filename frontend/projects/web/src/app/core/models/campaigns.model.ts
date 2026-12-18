/*
 * Contratos do contexto Campaigns consumidos pelo frontend.
 * Nomes em inglês conforme CONTEXTO.md, seção 9. Documentação: docs/arquitetura/contratos-api.md.
 */

/** Status da campanha (mesmos valores do backend). */
export type CampaignStatus = 'Inactive' | 'Active' | 'Paused' | 'Completed' | 'Cancelled';

/**
 * Filtro do Painel de Transparência:
 * - `ongoing`: em andamento (`Active` e `Paused`), o padrão;
 * - `closed`: encerradas (`Completed` e `Cancelled`), com o total final.
 * `Inactive` nunca aparece no painel.
 */
export type TransparencyPanelScope = 'ongoing' | 'closed';

/** Item do read model `ListTransparencyPanelCampaigns` (`GET /campaigns/transparency-panel`). */
export interface TransparencyPanelCampaign {
  id: string;
  title: string;
  description: string;
  /** Imagem de capa opcional; `null` mostra a imagem padrão. */
  coverImageUrl: string | null;
  status: CampaignStatus;
  financialGoal: number;
  /** Soma das doações recebidas (pagamento aprovado), atualizada pelo Worker. */
  totalRaised: number;
  /** ISO 8601 (UTC). */
  startDate: string;
  /** ISO 8601 (UTC). */
  endDate: string;
  /**
   * Se a campanha aceita doação agora: `Active` e dentro do período (`startDate` ≤ agora ≤ `endDate`).
   * Calculado pelo backend, que é quem conhece a regra.
   */
  acceptsDonations: boolean;
  /** Motivo do encerramento (só em `Completed` e `Cancelled`), ex.: "Data fim atingida". */
  closingReason: string | null;
}

/** Números do topo do painel (`GET /campaigns/transparency-panel/summary`). */
export interface TransparencyPanelSummary {
  /** Soma do `totalRaised` de todas as campanhas do painel (em andamento e encerradas). */
  totalRaised: number;
  /** Quantidade de doações recebidas (pagamento aprovado). */
  donationsCount: number;
  /** Campanhas `Active` e `Paused`. */
  ongoingCampaigns: number;
}

/** Read model `GetCampaignDetails` (`GET /campaigns/{id}`): tudo do painel e mais a contagem de doações. */
export interface CampaignDetails extends TransparencyPanelCampaign {
  /** Quantidade de doações recebidas (pagamento aprovado) nesta campanha. */
  donationsCount: number;
}

/**
 * Item do `GET /management/campaigns` (read model `ListManagerCampaigns`): todas as campanhas,
 * inclusive `Inactive`, para a tela de gestão. Só para `GestorONG`.
 */
export interface ManagerCampaign {
  id: string;
  title: string;
  coverImageUrl: string | null;
  status: CampaignStatus;
  financialGoal: number;
  totalRaised: number;
  /** Soma estornada aos doadores quando a campanha foi cancelada; `0` nos outros casos. */
  refundedTotal: number;
  /** Já recebeu doação paga: define se pode inativar (R1) e as regras de edição R2/R3. */
  hasReceivedDonations: boolean;
  /** ISO 8601 (UTC). */
  startDate: string;
  /** ISO 8601 (UTC). */
  endDate: string;
  closingReason: string | null;
}

/** Ações de status da gestão (`POST /management/campaigns/{id}/{action}`). */
export type CampaignStatusAction =
  'activate' | 'deactivate' | 'pause' | 'resume' | 'complete' | 'cancel';

/** Corpo de `complete` e `cancel`: o motivo é obrigatório. */
export interface CloseCampaignRequest {
  reason: string;
}

/** Status escolhido na criação: publicar agora ou deixar guardada até ativar. */
export type NewCampaignStatus = 'Active' | 'Inactive';

/** Corpo do `POST /management/campaigns` (comando `CreateCampaign`). */
export interface CreateCampaignRequest {
  title: string;
  description: string;
  financialGoal: number;
  /** ISO 8601 (UTC): início do dia no fuso de Brasília. */
  startDate: string;
  /** ISO 8601 (UTC): fim do dia no fuso de Brasília. Não pode estar no passado. */
  endDate: string;
  status: NewCampaignStatus;
  /** URL devolvida pelo `POST /management/cover-images`; `null` usa a capa padrão. */
  coverImageUrl: string | null;
}

/** Resposta do `POST /management/cover-images` (upload da imagem de capa). */
export interface CoverImageUploaded {
  url: string;
}
