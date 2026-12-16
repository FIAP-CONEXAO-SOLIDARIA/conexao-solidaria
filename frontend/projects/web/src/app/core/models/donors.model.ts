/*
 * Contratos do contexto Identity (perfil do doador) consumidos pelo frontend.
 * Login, cadastro e senha ficam no Keycloak; aqui só o perfil ligado ao `sub` do JWT.
 */

/** Perfil do doador logado (`GET /donors/me`). */
export interface DonorProfile {
  /** `sub` do JWT. */
  id: string;
  fullName: string;
  email: string;
  /**
   * CPF mascarado (`***.982.247-**`) ou `null` se ainda não foi informado.
   * O CPF é pedido uma única vez, na primeira doação, e não pode ser alterado pela plataforma.
   */
  maskedCpf: string | null;
}

/** Corpo do `PUT /donors/me` (comando `ProvideDonorCpf`). */
export interface ProvideDonorCpfRequest {
  /** Só os 11 dígitos. */
  cpf: string;
}
