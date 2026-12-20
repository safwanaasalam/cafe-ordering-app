import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import LogoutButton from '@/components/LogoutButton';

/**
 * Server-protected placeholder page for delivery staff.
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

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Delivery area</h1>
          <p className="text-sm text-gray-600">Signed in as {staffName}</p>
        </div>
        <LogoutButton />
      </div>
    </main>
  );
}
