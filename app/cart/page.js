'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartProvider';
import { DELIVERY_FEE } from '@/lib/orderRules';
import { saveRecentOrderRef } from '@/lib/recentOrders';
import { CAFE_NAME } from '@/lib/siteConfig';

/**
 * Cart and checkout page for reviewing items, choosing pickup/delivery, and placing an order.
 */
export default function CartPage() {
  const router = useRouter();
  const { items, increase, decrease, remove, clear } = useCart();

  const [orderType, setOrderType] = useState('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const estimatedDeliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const estimatedTotal = subtotal + estimatedDeliveryFee;

  async function handleSubmit(event) {
    event.preventDefault();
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

      saveRecentOrderRef(data.ref);
      clear();
      router.push(`/pay/${data.ref}`);
    } catch {
      setError('Network error while placing order. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <header className="mb-6 flex items-center justify-between border-b border-stone-200 pb-4">
        <div>
          <p className="text-sm font-medium text-amber-700">{CAFE_NAME}</p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">Your Cart</h1>
        </div>
        <Link
          href="/menu"
          className="text-sm font-medium text-stone-700 underline hover:text-stone-900"
        >
          Back to Menu
        </Link>
      </header>

      {items.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
          <p className="text-base font-medium text-stone-700">
            Your cart is empty
          </p>
          <Link
            href="/menu"
            className="mt-4 inline-block rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Cart items list */}
          <section className="space-y-3">
            {items.map((item) => (
              <div
                key={item.menuItemId}
                className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-stone-900">{item.name}</p>
                  <p className="text-sm text-stone-600">
                    ₹{Number(item.price).toFixed(2)} each
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Decrease ${item.name}`}
                    onClick={() => decrease(item.menuItemId)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-300 text-sm font-semibold text-stone-800 hover:bg-stone-100"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-sm font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${item.name}`}
                    onClick={() => increase(item.menuItemId)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-300 text-sm font-semibold text-stone-800 hover:bg-stone-100"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.menuItemId)}
                    className="ml-2 text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* Order summary */}
          <section className="rounded-xl border border-stone-200 bg-white p-4">
            <h2 className="mb-3 text-base font-semibold text-stone-900">
              Order Summary
            </h2>
            <div className="space-y-1.5 text-sm text-stone-700">
              {items.map((item) => (
                <div key={item.menuItemId} className="flex justify-between">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>
                    ₹{(Number(item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="border-t border-stone-200 pt-2 flex justify-between">
                <span>Subtotal (estimate)</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery fee (estimate)</span>
                <span>₹{estimatedDeliveryFee.toFixed(2)}</span>
              </div>
              <div className="border-t border-stone-200 pt-2 flex justify-between text-base font-semibold text-stone-900">
                <span>Total (estimate)</span>
                <span>₹{estimatedTotal.toFixed(2)}</span>
              </div>
            </div>
          </section>

          {/* Checkout form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-stone-200 bg-white p-4"
          >
            <div>
              <span className="mb-2 block text-sm font-medium text-stone-800">
                Order Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                {['pickup', 'delivery'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition ${
                      orderType === type
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="customerName"
                className="mb-1 block text-sm font-medium text-stone-800"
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
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="customerPhone"
                className="mb-1 block text-sm font-medium text-stone-800"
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
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
              />
            </div>

            {orderType === 'delivery' && (
              <>
                <div>
                  <label
                    htmlFor="deliveryAddress"
                    className="mb-1 block text-sm font-medium text-stone-800"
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
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="deliveryPincode"
                    className="mb-1 block text-sm font-medium text-stone-800"
                  >
                    Pincode
                  </label>
                  <input
                    id="deliveryPincode"
                    type="text"
                    required
                    value={deliveryPincode}
                    onChange={(e) => setDeliveryPincode(e.target.value)}
                    placeholder="e.g. 560001"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
            >
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </form>
        </div>
      )}
    </main>
  );
}
