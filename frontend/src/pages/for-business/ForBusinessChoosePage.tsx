import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Logo } from '../../components/icons'
import {
  BUSINESS_DASHBOARD_PATH,
  FOR_BUSINESS_JOIN_PATH,
  FOR_BUSINESS_SETUP_PATH,
  setBusinessAccountChoice,
} from '../../lib/businessAccount'
import { useBusinessSetup } from '../../context/BusinessSetupContext'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import '../../business-setup/business-setup.css'

const CHOOSE_IMAGE =
  'https://images.unsplash.com/photo-1625047509248-ec889cbff50f?w=1200&q=85'

export function ForBusinessChoosePage() {
  const navigate = useNavigate()
  const { ready } = useRequireAuth('/for-business/choose')
  const { setupComplete } = useBusinessSetup()

  useEffect(() => {
    if (ready && setupComplete) {
      navigate(BUSINESS_DASHBOARD_PATH, { replace: true })
    }
  }, [ready, setupComplete, navigate])

  if (!ready) return null

  const onCreate = () => {
    setBusinessAccountChoice('create')
    navigate(FOR_BUSINESS_SETUP_PATH)
  }

  const onJoin = () => {
    setBusinessAccountChoice('join')
    navigate(FOR_BUSINESS_JOIN_PATH)
  }

  return (
    <div className="fb-choose bs-setup flex min-h-screen flex-col lg:grid lg:grid-cols-2 lg:flex-row">
      <div className="relative flex flex-1 flex-col">
        <div className="flex items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/for-business" className="text-white/90 transition-opacity hover:opacity-80">
            <Logo className="h-7 w-auto text-white sm:h-8" />
          </Link>
          <Link
            to="/for-business"
            className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            Back
          </Link>
        </div>

        <div className="flex flex-1 flex-col justify-center px-5 pb-10 pt-4 sm:px-10 sm:pb-16 lg:px-14 lg:pb-20">
          <h1 className="max-w-md text-2xl font-semibold leading-snug tracking-tight text-white sm:text-3xl lg:text-[2rem]">
            How would you like to set up your business on Mercoto?
          </h1>

          <div className="mt-8 flex max-w-lg flex-col gap-3 sm:mt-10">
            <button
              type="button"
              onClick={onCreate}
              className="fb-choose__option group flex w-full items-center justify-between gap-4 rounded-xl border border-zinc-700 bg-transparent px-5 py-4 text-left transition-colors hover:border-zinc-500 hover:bg-zinc-900/80"
            >
              <span className="text-base font-medium text-white sm:text-lg">
                Create a new business account
              </span>
              <ChevronRight
                className="h-5 w-5 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                aria-hidden
              />
            </button>

            <button
              type="button"
              onClick={onJoin}
              className="fb-choose__option group flex w-full items-center justify-between gap-4 rounded-xl border border-zinc-700 bg-transparent px-5 py-4 text-left transition-colors hover:border-zinc-500 hover:bg-zinc-900/80"
            >
              <span>
                <span className="block text-base font-medium text-white sm:text-lg">
                  Join an existing business on Mercoto
                </span>
                <span className="mt-1 block text-sm text-zinc-500 group-hover:text-zinc-400">
                  Find the business you want to join
                </span>
              </span>
              <ChevronRight
                className="h-5 w-5 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                aria-hidden
              />
            </button>
          </div>
        </div>
      </div>

      <div className="relative hidden min-h-screen lg:block">
        <img
          src={CHOOSE_IMAGE}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent lg:bg-gradient-to-l lg:from-[#050505]/80 lg:via-transparent lg:to-transparent" />
      </div>
    </div>
  )
}
