import { campaignsHandlers } from './campaigns.handlers';
import { donationsHandlers } from './donations.handlers';
import { donorsHandlers } from './donors.handlers';

/** Todos os handlers do MSW. Cada contexto (Campaigns, Identity, Donations) tem o seu arquivo. */
export const handlers = [...campaignsHandlers, ...donorsHandlers, ...donationsHandlers];
