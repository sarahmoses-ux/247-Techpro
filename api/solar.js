import { createRepairHandler } from './repairs.js';

// Reuse the established SMTP delivery, origin checks and request limits.
// Solar estimates are recalculated on the server before emailing the team.
export default createRepairHandler({ solar: true });
