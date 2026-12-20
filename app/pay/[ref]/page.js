import MockPaymentClient from '@/components/MockPaymentClient';

/**
 * Simulated payment page awaiting dynamic route params.
 */
export default async function PayPage({ params }) {
  const { ref } = await params;
  return <MockPaymentClient orderRef={ref} />;
}
