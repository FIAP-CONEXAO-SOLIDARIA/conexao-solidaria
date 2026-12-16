import { delay, HttpResponse } from 'msw';

/**
 * Cenário de teste escolhido pela URL da página: `?cenario=vazio`, `?cenario=erro`, `?cenario=lento`
 * ou `?cenario=pix-expirado` (o Pix vence em 20 s e não é pago).
 * Serve para ver os estados de vazio, erro, carregando e expirado sem mexer no código.
 */
export type MockScenario = 'normal' | 'vazio' | 'erro' | 'lento' | 'pix-expirado';

const SCENARIOS: readonly MockScenario[] = ['vazio', 'erro', 'lento', 'pix-expirado'];

export function currentScenario(): MockScenario {
  const value = new URLSearchParams(globalThis.location?.search ?? '').get('cenario');
  return SCENARIOS.find((scenario) => scenario === value) ?? 'normal';
}

/** Atraso de rede simulado: ~400 ms, ou 3 s no cenário "lento". */
export function networkDelay(): Promise<void> {
  return delay(currentScenario() === 'lento' ? 3000 : 400);
}

/** Erro no formato Problem Details (RFC 9457), igual ao que as APIs vão devolver. */
export function problemResponse(
  status = 500,
  detail = 'Não foi possível carregar os dados. Tente de novo.',
  title = 'Erro inesperado',
) {
  return HttpResponse.json(
    { type: 'about:blank', title, status, detail },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}
