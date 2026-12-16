import { delay, HttpResponse } from 'msw';

/**
 * Cenário de teste escolhido pela URL da página: `?cenario=vazio`, `?cenario=erro` ou `?cenario=lento`.
 * Serve para ver os estados de vazio, erro e carregando sem mexer no código.
 */
export type MockScenario = 'normal' | 'vazio' | 'erro' | 'lento';

export function currentScenario(): MockScenario {
  const value = new URLSearchParams(globalThis.location?.search ?? '').get('cenario');
  return value === 'vazio' || value === 'erro' || value === 'lento' ? value : 'normal';
}

/** Atraso de rede simulado: ~400 ms, ou 3 s no cenário "lento". */
export function networkDelay(): Promise<void> {
  return delay(currentScenario() === 'lento' ? 3000 : 400);
}

/** Erro 500 no formato Problem Details (RFC 9457), igual ao que as APIs vão devolver. */
export function problemResponse(
  status = 500,
  detail = 'Não foi possível carregar os dados. Tente de novo.',
) {
  return HttpResponse.json(
    { type: 'about:blank', title: 'Erro inesperado', status, detail },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}
