import { campaignsHandlers } from './campaigns.handlers';

/** Todos os handlers do MSW. Cada contexto (Campaigns, Donations…) tem o seu arquivo. */
export const handlers = [...campaignsHandlers];
