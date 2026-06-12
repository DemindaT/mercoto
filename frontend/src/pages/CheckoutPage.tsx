import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { useApp } from '../context/AppContext'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { formatPrice } from '../data/catalog'

export function CheckoutPage() {
  const { ready } = useRequireAuth('/checkout')
  const { cart, clearCart } = useApp()
  const [paid, setPaid] = useState(false)
  const [shipping, setShipping] = useState({
    name: '',
    line1: '',
    city: '',
    postal: '',
    phone: '',
  })

  if (!ready) return null

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const shippingReady =
    shipping.name.trim() &&
    shipping.line1.trim() &&
    shipping.city.trim() &&
    shipping.phone.trim()

  if (cart.length === 0 && !paid) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <BackLink to="/shops" label="Shops" className="!flex justify-center" />
          <p className="mt-4">Cart is empty.</p>
          <Link to="/shops" className="btn-primary mt-4 inline-block">
            Browse parts
          </Link>
        </div>
      </PageLayout>
    )
  }

  if (paid) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <BackLink to="/shops" label="Shops" className="!flex justify-center" />
          <h1 className="mt-4 text-2xl font-bold text-brand-black">Order confirmed</h1>
          <p className="mt-2 text-sm text-brand-gray-600">
            Payment received. Vendor notified to ship to {shipping.city || 'your address'}.
          </p>
          <Link to="/" className="btn-primary mt-6 inline-block">
            Home
          </Link>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="mx-auto max-w-xl px-4 pb-16 pt-4 sm:px-6">
        <BackLink to="/cart" label="Cart" />
        <h1 className="text-2xl font-bold text-brand-black">Checkout</h1>
        <p className="mt-2 text-sm text-brand-gray-600">
          Path 4 · Shipping address + card payment (Stripe demo).
        </p>

        <div className="mt-6 space-y-4">
          <div className="rounded-xl border border-brand-gray-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-brand-black">Shipping address</h2>
            <div className="mt-3 space-y-3">
              <input
                className="input-field"
                placeholder="Full name"
                value={shipping.name}
                onChange={(e) => setShipping((s) => ({ ...s, name: e.target.value }))}
              />
              <input
                className="input-field"
                placeholder="Street address"
                value={shipping.line1}
                onChange={(e) => setShipping((s) => ({ ...s, line1: e.target.value }))}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  className="input-field"
                  placeholder="City"
                  value={shipping.city}
                  onChange={(e) => setShipping((s) => ({ ...s, city: e.target.value }))}
                />
                <input
                  className="input-field"
                  placeholder="Postal code"
                  value={shipping.postal}
                  onChange={(e) => setShipping((s) => ({ ...s, postal: e.target.value }))}
                />
              </div>
              <input
                className="input-field"
                type="tel"
                placeholder="Phone for delivery"
                value={shipping.phone}
                onChange={(e) => setShipping((s) => ({ ...s, phone: e.target.value }))}
              />
            </div>
          </div>

          <div className="rounded-xl border border-brand-gray-200 bg-white p-5">
            <p className="text-sm text-brand-gray-500">{cart.length} item(s)</p>
            <p className="mt-2 text-2xl font-bold">{formatPrice(total)}</p>
            <input className="input-field mt-4" placeholder="Card number (demo)" />
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input className="input-field" placeholder="MM/YY" />
              <input className="input-field" placeholder="CVC" />
            </div>
            <button
              type="button"
              className="btn-primary mt-4 w-full py-3"
              disabled={!shippingReady}
              onClick={() => {
                clearCart()
                setPaid(true)
              }}
            >
              Pay {formatPrice(total)}
            </button>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
