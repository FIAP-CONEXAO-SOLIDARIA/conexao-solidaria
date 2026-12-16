import { DonorProfile } from '../models/donors.model';

/** Token falso que o login simulado manda no `Authorization`; os handlers recusam outros (401). */
export const MOCK_TOKEN = 'mock-token-doador';

/** Doadora de teste do login simulado. */
export const MOCK_DONOR = {
  id: '0d7c3f52-5b1e-4f7a-9a51-6a2b9c1e4d10',
  fullName: 'Maria Alves',
  email: 'maria.alves@exemplo.com',
};

/** CPF válido que o mock trata como "já usado por outra conta" (409), para testar o erro. */
export const MOCK_CPF_IN_USE = '52998224725';

const CPF_STORAGE_KEY = 'cs-mock-donor-cpf';

/**
 * Perfil da doadora de teste. O CPF fica no `sessionStorage` para sobreviver ao recarregar a página;
 * feche a aba para voltar ao estado de "primeira doação".
 */
export const mockDonorStore = {
  profile(): DonorProfile {
    const cpf = sessionStorage.getItem(CPF_STORAGE_KEY);
    return { ...MOCK_DONOR, maskedCpf: cpf ? maskStoredCpf(cpf) : null };
  },
  hasCpf(): boolean {
    return sessionStorage.getItem(CPF_STORAGE_KEY) !== null;
  },
  saveCpf(cpf: string): void {
    sessionStorage.setItem(CPF_STORAGE_KEY, cpf);
  },
};

function maskStoredCpf(cpf: string): string {
  return `***.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-**`;
}
