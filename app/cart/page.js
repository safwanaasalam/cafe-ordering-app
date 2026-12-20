import CartClient from '@/components/CartClient';

export const metadata = {
  title: 'Your Cart',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Cart and checkout page (noindex).
 */
export default function CartPage() {
  return <CartClient />;
}
