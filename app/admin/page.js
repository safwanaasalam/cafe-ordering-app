import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { getAdminOrdersAndMembers } from '@/lib/adminData';
import AdminDashboard from '@/components/AdminDashboard';

export const metadata = {
  title: 'Admin',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Server-protected admin page; prefetches initial orders and delivery members once.
 */
export default async function AdminPage() {
  let staffName = '';
  let redirectTarget = null;

  try {
    const { name } = await requireRole(['admin']);
    staffName = name;
  } catch (error) {
    if (error?.status === 403 && error?.role === 'delivery') {
      redirectTarget = '/delivery';
    } else {
      redirectTarget = '/login';
    }
  }

  if (redirectTarget) {
    redirect(redirectTarget);
  }

  const { orders, members } = await getAdminOrdersAndMembers();

  return (
    <AdminDashboard
      staffName={staffName}
      initialOrders={orders}
      initialMembers={members}
    />
  );
}
