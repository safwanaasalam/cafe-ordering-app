'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartProvider';
import { DELIVERY_FEE } from '@/lib/orderRules';
import { saveRecentOrderRef } from '@/lib/recentOrders';
import { SITE_CONFIG } from '@/lib/siteConfig';
import BrandHeader from '@/components/BrandHeader';

/**
 * Cart and checkout client view with single-level cards, thin dividers, and sticky mobile submit bar.
 */
export default function CartClient() {
  const router = useRouter();
  const { items, increase, decrease, remove, clear } = useCart();

  const [orderType, setOrderType] = useState('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const estimatedDeliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const estimatedTotal = subtotal + estimatedDeliveryFee;

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting || redirecting) return;
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        customerName,
        customerPhone,
        orderType,
        ...(orderType === 'delivery'
          ? { deliveryAddress, deliveryPincode }
          : {}),
        items: items.map(({ menuItemId, quantity }) => ({
          menuItemId,
          quantity,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to place order');
        setSubmitting(false);
        return;
      }

      setRedirecting(true);
      saveRecentOrderRef(data.ref);
      clear();
      router.push(`/pay/${data.ref}`);
    } catch {
      setError('Network error while placing order. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <BrandHeader />

      <main className="cafe-transaction mx-auto w-full max-w-7xl flex-1 px-4 pb-32 pt-8 sm:px-6 lg:pb-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[var(--text-espresso)] sm:text-4xl">
              Your <span className="text-[var(--accent-caramel)]">Cart</span>
            </h1>
            <p className="mt-1 text-base text-[var(--text-muted)]">
              Review your items and choose pickup or local delivery.
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-5 text-base font-semibold text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
          >
            Back to Menu
          </Link>
        </div>

        {redirecting ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-10 text-center shadow-[var(--shadow-card)]"
          >
            <span
              aria-hidden="true"
              className="mb-3 h-7 w-7 animate-spin rounded-full border-3 border-[var(--border-warm)] border-t-[var(--accent-caramel)]"
            />
            <p className="text-lg font-bold text-[var(--text-espresso)]">
              Placing your order…
            </p>
            <p className="mt-1 text-base text-[var(--text-muted)]">
              Taking you to payment.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-10 text-center shadow-[var(--shadow-card)]">
            <p className="text-lg font-bold text-[var(--text-espresso)]">
              Your cart is empty
            </p>
            <p className="mt-2 text-base text-[var(--text-muted)]">
              Add something warm from our menu to get started.
            </p>
            <Link
              href="/menu"
              className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--accent-caramel)] px-7 text-base font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <form
            id="checkout-form"
            onSubmit={handleSubmit}
            className="grid items-start gap-6 lg:grid-cols-[1fr_380px]"
          >
            {/* Left column: Cart items + Pickup/Delivery + Details */}
            <div className="space-y-6">
              <section className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
                <h2 className="mb-2 text-xl font-bold text-[var(--text-espresso)]">
                  Items in your cart
                </h2>
                <div className="divide-y divide-[var(--border-warm)]">
                  {items.map((item) => (
                    <div
                      key={item.menuItemId}
                      className="cafe-cart-item flex flex-wrap items-center justify-between gap-3 py-4 first:pt-2 last:pb-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-bold text-[var(--text-espresso)]">
                          {item.name}
                        </p>
                        <p className="text-base text-[var(--text-muted)]">
                          ₹{Number(item.price).toFixed(2)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name}`}
                          onClick={() => decrease(item.menuItemId)}
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-warm)] bg-white text-lg font-bold text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-base font-bold text-[var(--text-espresso)]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.name}`}
                          onClick={() => increase(item.menuItemId)}
                          className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-caramel)] text-lg font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(item.menuItemId)}
                          className="ml-1 inline-flex min-h-[44px] items-center rounded-full px-3 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-5 rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
                <h2 className="text-xl font-bold text-[var(--text-espresso)]">
                  How would you like it?
                </h2>

                <div>
                  <span className="mb-2 block text-base font-medium text-[var(--text-espresso)]">
                    Order Type
                  </span>
                  <div className="grid grid-cols-2 gap-2 rounded-full border border-[var(--border-warm)] bg-[var(--bg-cream)] p-1.5">
                    {['pickup', 'delivery'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setOrderType(type)}
                        className={`min-h-[44px] rounded-full px-4 py-2 text-base font-bold capitalize transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] ${
                          orderType === type
                            ? 'bg-[var(--accent-caramel)] text-white shadow-xs'
                            : 'text-[var(--text-espresso)] hover:bg-white'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-[var(--text-muted)]">
                    {orderType === 'pickup'
                      ? `Pickup at ${SITE_CONFIG.formattedAddress}`
                      : 'Local delivery within our serviceable pincodes'}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="customerName"
                      className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
                    >
                      Name
                    </label>
                    <input
                      id="customerName"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="customerPhone"
                      className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
                    >
                      Phone (10 digits)
                    </label>
                    <input
                      id="customerPhone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="9876543210"
                      className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                    />
                  </div>
                </div>

                {orderType === 'delivery' && (
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="deliveryAddress"
                        className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
                      >
                        Delivery Address
                      </label>
                      <textarea
                        id="deliveryAddress"
                        required
                        rows={2}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="House/flat number, street, landmark"
                        className="min-h-[72px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="deliveryPincode"
                        className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
                      >
                        Pincode
                      </label>
                      <input
                        id="deliveryPincode"
                        type="text"
                        required
                        value={deliveryPincode}
                        onChange={(e) => setDeliveryPincode(e.target.value)}
                        placeholder={`e.g. ${SITE_CONFIG.address.postalCode}`}
                        className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-base font-medium text-red-800"
                  >
                    {error}
                  </p>
                )}
              </section>
            </div>

            {/* Right column: Order summary */}
            <aside className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6 lg:sticky lg:top-6">
              <h2 className="mb-4 text-xl font-bold text-[var(--text-espresso)]">
                Order Summary
              </h2>
              <div className="space-y-2.5 text-base text-[var(--text-muted)]">
                {items.map((item) => (
                  <div key={item.menuItemId} className="flex justify-between gap-2">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium text-[var(--text-espresso)]">
                      ₹{(Number(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-[var(--border-warm)] pt-3">
                  <span>Subtotal (estimate)</span>
                  <span className="font-medium text-[var(--text-espresso)]">
                    ₹{subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery fee (estimate)</span>
                  <span className="font-medium text-[var(--text-espresso)]">
                    ₹{estimatedDeliveryFee.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[var(--border-warm)] pt-3 text-lg font-bold text-[var(--text-espresso)]">
                  <span>Total (estimate)</span>
                  <span>₹{estimatedTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || redirecting}
                className="mt-6 hidden min-h-[48px] w-full rounded-full bg-[var(--accent-caramel)] px-6 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50 lg:block"
              >
                {submitting || redirecting ? 'Placing Order...' : 'Place Order'}
              </button>
            </aside>
          </form>
        )}
      </main>

      {/* Sticky Place Order bar on mobile */}
      {!redirecting && items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border-warm)] bg-[var(--bg-surface)]/95 px-4 py-3 shadow-[var(--shadow-float)] backdrop-blur-xs lg:hidden">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--text-muted)]">
                Total (estimate)
              </p>
              <p className="text-lg font-bold text-[var(--text-espresso)]">
                ₹{estimatedTotal.toFixed(2)}
              </p>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || redirecting}
              className="min-h-[48px] flex-1 max-w-xs rounded-full bg-[var(--accent-caramel)] px-6 py-3 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
            >
              {submitting || redirecting ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
