import { environment } from '../../../environments/environment';

/** Monta a URL de um endpoint da API: `apiUrl('/campaigns')` → `/api/campaigns`. */
export function apiUrl(path: string): string {
  return `${environment.apiUrl}${path}`;
}
