import { HttpResponse } from 'msw';
import { MOCK_TOKEN } from './donors.data';

/** Simula a API validando o JWT: sem o token do login simulado, responde 401 em Problem Details. */
export function unauthorized(request: Request): Response | undefined {
  if (request.headers.get('Authorization') === `Bearer ${MOCK_TOKEN}`) {
    return undefined;
  }
  return HttpResponse.json(
    {
      type: 'about:blank',
      title: 'Não autenticado',
      status: 401,
      detail: 'Entre na sua conta para continuar.',
    },
    { status: 401, headers: { 'Content-Type': 'application/problem+json' } },
  );
}
