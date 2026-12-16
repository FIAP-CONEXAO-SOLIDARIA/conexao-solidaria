/**
 * Erro das APIs no formato Problem Details (RFC 9457), `Content-Type: application/problem+json`.
 * O `detail` vem em português, pronto para mostrar na tela.
 */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  /** Erros por campo (400), com o nome do campo em inglês: `{ "cpf": ["CPF inválido."] }`. */
  errors?: Record<string, string[]>;
}

/** Lê o `detail` de um erro HTTP; se não for Problem Details, devolve a mensagem padrão. */
export function problemDetail(error: unknown, fallback: string): string {
  const body = (error as { error?: Partial<ProblemDetails> } | null)?.error;
  return typeof body?.detail === 'string' && body.detail ? body.detail : fallback;
}

/** Status HTTP de um erro (`0` se não houver). */
export function httpStatus(error: unknown): number {
  const status = (error as { status?: unknown } | null)?.status;
  return typeof status === 'number' ? status : 0;
}
