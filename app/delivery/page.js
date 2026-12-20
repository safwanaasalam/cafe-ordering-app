import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import DeliveryDashboard from '@/components/DeliveryDashboard';

export const metadata = {
  title: 'Delivery',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Server-protected delivery staff page.
 */
export default async function DeliveryPage() {
  let staffName = '';
  let redirectTarget = null;

  try {
    const { name } = await requireRole(['delivery']);
    staffName = name;
  } catch (error) {
    if (error?.status === 403 && error?.role === 'admin') {
      redirectTarget = '/admin';
    } else {
      redirectTarget = '/login';
    }
  }

  if (redirectTarget) {
    redirect(redirectTarget);
  }

  return <DeliveryDashboard staffName={staffName} />;
}
