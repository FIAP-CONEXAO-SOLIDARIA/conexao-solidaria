import { HttpResponse } from 'msw';
import { MOCK_TOKEN } from './donors.data';
import { MOCK_MANAGER_TOKEN } from './managers.data';

type Role = 'Doador' | 'GestorONG';

const TOKEN_ROLE: Record<string, Role> = {
  [MOCK_TOKEN]: 'Doador',
  [MOCK_MANAGER_TOKEN]: 'GestorONG',
};

/**
 * Simula a API validando o JWT e a role (RBAC): sem token do login simulado responde 401; com
 * token de outra role, 403. Os dois em Problem Details.
 */
export function requireRole(request: Request, role: Role): Response | undefined {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
  const current = TOKEN_ROLE[token];
  if (current === role) {
    return undefined;
  }
  const status = current ? 403 : 401;
  return HttpResponse.json(
    {
      type: 'about:blank',
      title: current ? 'Sem permissão' : 'Não autenticado',
      status,
      detail: current
        ? 'Sua conta não tem permissão para esta ação.'
        : 'Entre na sua conta para continuar.',
    },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

/** Endpoints do doador: exige o token da doadora de teste. */
export function unauthorized(request: Request): Response | undefined {
  return requireRole(request, 'Doador');
}
