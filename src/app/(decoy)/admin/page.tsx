import { handleDecoyTrap } from '../DecoyTrapView';

export const dynamic = 'force-dynamic';

export default async function DecoyAdminPage() {
  return handleDecoyTrap('/admin');
}
