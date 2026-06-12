/** Post-login business onboarding entry and setup paths */
export const FOR_BUSINESS_CHOOSE_PATH = '/for-business/choose'
export const FOR_BUSINESS_SETUP_PATH = '/for-business/setup'
export const FOR_BUSINESS_JOIN_PATH = '/for-business/join'

export { BUSINESS_DASHBOARD_PATH } from '../data/business'

const CHOICE_KEY = 'mercoto_business_account_choice'

export type BusinessAccountChoice = 'create' | 'join'

export function setBusinessAccountChoice(choice: BusinessAccountChoice): void {
  sessionStorage.setItem(CHOICE_KEY, choice)
}

export function getBusinessAccountChoice(): BusinessAccountChoice | null {
  const value = sessionStorage.getItem(CHOICE_KEY)
  if (value === 'create' || value === 'join') return value
  return null
}

export function clearBusinessAccountChoice(): void {
  sessionStorage.removeItem(CHOICE_KEY)
}
