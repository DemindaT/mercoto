import { useCallback, useState } from 'react'

const STORAGE_KEY = 'mercoto_business_stripe_enabled'
const LEGACY_KEY = 'mercoto_garage_stripe_enabled'

function readEnabled(): boolean {
  try {
    if (localStorage.getItem(STORAGE_KEY) === '1') return true
    if (localStorage.getItem(LEGACY_KEY) === '1') return true
    return false
  } catch {
    return false
  }
}

export function useBusinessPaymentSettings() {
  const [enableOnlinePayments, setEnableOnlinePaymentsState] = useState(readEnabled)

  const setEnableOnlinePayments = useCallback((value: boolean) => {
    setEnableOnlinePaymentsState(value)
    try {
      localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [])

  return { enableOnlinePayments, setEnableOnlinePayments }
}
