import MockPaymentClient from '@/components/MockPaymentClient';

export const metadata = {
  title: 'Payment',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Simulated payment page awaiting dynamic route params.
 */
export default async function PayPage({ params }) {
  const { ref } = await params;
  return <MockPaymentClient orderRef={ref} />;
}
