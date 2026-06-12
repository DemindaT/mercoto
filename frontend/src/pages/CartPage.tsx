import { Link } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { useApp } from '../context/AppContext'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { formatPrice } from '../data/catalog'

export function CartPage() {
  const { ready } = useRequireAuth('/cart')
  const { cart, updateCartQty, removeFromCart, vehicles } = useApp()

  if (!ready) return null

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)

  return (
    <PageLayout>
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-4 sm:px-6">
        <BackLink to="/shops" label="Shops" />
        <h1 className="text-2xl font-bold text-brand-black">Cart</h1>
        <p className="mt-2 text-sm text-brand-gray-600">
          Path 4 · Parts compatible with{' '}
          {vehicles[0] ? `${vehicles[0].brand} ${vehicles[0].model}` : 'your vehicle'}.
        </p>

        {cart.length === 0 ? (
          <div className="mt-8 text-center">
            <p className="text-sm text-brand-gray-500">Your cart is empty.</p>
            <Link to="/shops" className="btn-primary mt-4 inline-block">
              Browse shops
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-6 space-y-3">
              {cart.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-4 rounded-xl border border-brand-gray-200 bg-white p-4"
                >
                  <img alt="" className="h-16 w-16 rounded-lg object-cover" src={item.imageUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-brand-black">{item.name}</p>
                    <p className="text-xs text-brand-gray-500">{item.shopName}</p>
                    <p className="mt-1 font-bold">{formatPrice(item.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center rounded-full border text-sm"
                        onClick={() => updateCartQty(item.id, item.qty - 1)}
                      >
                        −
                      </button>
                      <span className="text-sm font-medium">{item.qty}</span>
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center rounded-full border text-sm"
                        onClick={() => updateCartQty(item.id, item.qty + 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="ml-auto text-xs text-error hover:underline"
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between border-t border-brand-gray-200 pt-4">
              <span className="font-bold">Total</span>
              <span className="text-xl font-bold">{formatPrice(total)}</span>
            </div>
            <Link to="/checkout" className="btn-primary mt-4 block w-full py-3 text-center">
              Checkout securely
            </Link>
          </>
        )}
      </div>
    </PageLayout>
  )
}
