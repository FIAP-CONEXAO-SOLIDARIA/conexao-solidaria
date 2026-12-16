import { http, HttpResponse } from 'msw';
import { apiUrl } from '../config/api-url';
import { DonorProfile, ProvideDonorCpfRequest } from '../models/donors.model';
import { unauthorized } from './auth-guard';
import { MOCK_CPF_IN_USE, mockDonorStore } from './donors.data';
import { networkDelay, problemResponse } from './mock-scenario';

/** Handlers do perfil do doador (contexto Identity). Contratos em docs/arquitetura/contratos-api.md. */
export const donorsHandlers = [
  http.get(apiUrl('/donors/me'), async ({ request }) => {
    await networkDelay();
    const denied = unauthorized(request);
    if (denied) {
      return denied;
    }
    const body: DonorProfile = mockDonorStore.profile();
    return HttpResponse.json(body);
  }),

  http.put(apiUrl('/donors/me'), async ({ request }) => {
    await networkDelay();
    const denied = unauthorized(request);
    if (denied) {
      return denied;
    }
    const { cpf } = (await request.json()) as ProvideDonorCpfRequest;
    if (mockDonorStore.hasCpf()) {
      return problemResponse(
        409,
        'O CPF já foi informado e não pode ser alterado. Fale com a ONG.',
        'Conflito',
      );
    }
    if (!/^\d{11}$/.test(cpf)) {
      return problemResponse(
        400,
        'CPF inválido. Confira os números digitados.',
        'Entrada inválida',
      );
    }
    if (cpf === MOCK_CPF_IN_USE) {
      return problemResponse(
        409,
        'Este CPF já está ligado a outra conta. Fale com a ONG.',
        'Conflito',
      );
    }
    mockDonorStore.saveCpf(cpf);
    return HttpResponse.json(mockDonorStore.profile());
  }),
];
