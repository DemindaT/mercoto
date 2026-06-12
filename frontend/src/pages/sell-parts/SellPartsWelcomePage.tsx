import { Link, useNavigate } from 'react-router-dom'
import { SellPartsLayout } from '../../components/sell-parts/SellPartsLayout'
import { StorefrontIcon, UserIcon } from '../../components/icons'
import { useSellParts } from '../../context/SellPartsContext'
import { isStoreProfileComplete } from '../../lib/sellPartsValidation'
import { loginPathWithRedirect } from '../../lib/auth'
import { useApp } from '../../context/AppContext'

export function SellPartsWelcomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useApp()
  const { setSellerType, storeProfile, cancelEditListing } = useSellParts()
  const storeReady = isStoreProfileComplete(storeProfile)

  const chooseIndividual = () => {
    cancelEditListing()
    setSellerType('individual')
    navigate('/sell-parts/create')
  }

  const chooseStore = () => {
    cancelEditListing()
    setSellerType('store')
    navigate(storeReady ? '/sell-parts/create' : '/sell-parts/store-setup')
  }

  return (
    <SellPartsLayout>
      <header className="mx-auto max-w-2xl text-center">
        <p className="sp-micro font-semibold uppercase tracking-widest text-[#888]">
          Sell Parts
        </p>
        <h1 className="sp-heading sp-heading--xl mt-3">How would you like to sell?</h1>
      </header>

      {!isAuthenticated ? (
        <div className="mx-auto mt-12 max-w-md text-center">
          <div className="sp-card px-6 py-10">
            <p className="sp-body">Log in to list spare parts for sale.</p>
            <Link
              to={loginPathWithRedirect('/sell-parts/welcome')}
              className="sp-btn-primary mt-6 inline-flex w-full justify-center sm:w-auto"
            >
              Log in to continue
            </Link>
          </div>
        </div>
      ) : (
        <div className="sp-gateway-grid mx-auto mt-12 max-w-2xl">
          <button
            type="button"
            className="sp-card sp-gateway-card sp-gateway-card--individual"
            onClick={chooseIndividual}
            aria-label="Sell as individual"
          >
            <span className="sp-gateway-card__icon sp-gateway-card__icon--individual" aria-hidden>
              <UserIcon className="!h-8 !w-8 !text-black" />
            </span>
            <span className="sp-gateway-card__title">Individual</span>
          </button>

          <button
            type="button"
            className="sp-card sp-gateway-card sp-gateway-card--store"
            onClick={chooseStore}
            aria-label="Sell as store or company"
          >
            <span className="sp-gateway-card__icon sp-gateway-card__icon--store" aria-hidden>
              <StorefrontIcon className="!h-8 !w-8 !text-black" />
            </span>
            <span className="sp-gateway-card__title">Store</span>
          </button>
        </div>
      )}
    </SellPartsLayout>
  )
}
