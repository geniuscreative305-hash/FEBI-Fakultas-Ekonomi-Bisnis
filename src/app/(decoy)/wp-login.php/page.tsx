import { handleDecoyTrap } from '../DecoyTrapView';

export const dynamic = 'force-dynamic';

export default async function DecoyWpLoginPage() {
  return handleDecoyTrap('/wp-login.php');
}
