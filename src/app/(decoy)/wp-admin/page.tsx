import { handleDecoyTrap } from '../DecoyTrapView';

export const dynamic = 'force-dynamic';

export default async function DecoyWpAdminPage() {
  return handleDecoyTrap('/wp-admin');
}
