import OrderTracker from '@/components/OrderTracker';

export const metadata = {
  title: 'Order Status',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Order tracking page that awaits dynamic route params and renders the live tracker.
 */
export default async function OrderPage({ params }) {
  const { ref } = await params;
  return <OrderTracker orderRef={ref} />;
}
