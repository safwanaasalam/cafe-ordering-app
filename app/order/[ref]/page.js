import OrderTracker from '@/components/OrderTracker';

/**
 * Order tracking page that awaits dynamic route params and renders the live tracker.
 */
export default async function OrderPage({ params }) {
  const { ref } = await params;
  return <OrderTracker orderRef={ref} />;
}
