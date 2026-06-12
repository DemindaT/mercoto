import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SupplementModal } from './SupplementModal'
import { useApp } from '../../context/AppContext'

/** Socket-style listener: shows urgent supplement modal on any customer route */
export function GlobalSupplementListener() {
  const { supplementAlert, getBooking, clearSupplementAlert, respondSupplement } = useApp()
  const location = useLocation()
  const navigate = useNavigate()

  const booking = supplementAlert ? getBooking(supplementAlert.bookingId) : undefined
  const onPartnerWorkspace = location.pathname.startsWith('/business/dashboard')

  useEffect(() => {
    if (supplementAlert && booking?.supplement?.status === 'pending' && !onPartnerWorkspace) {
      const onTrack = location.pathname === `/track/${supplementAlert.bookingId}`
      if (!onTrack) {
        navigate(`/track/${supplementAlert.bookingId}`)
      }
    }
  }, [supplementAlert, booking, onPartnerWorkspace, location.pathname, navigate])

  if (onPartnerWorkspace || !supplementAlert || !booking?.supplement) return null
  if (booking.supplement.status !== 'pending') return null

  return (
    <SupplementModal
      open
      supplement={booking.supplement}
      vehicleLabel={booking.vehicleLabel}
      onApprove={() => {
        respondSupplement(booking.id, true)
        clearSupplementAlert()
      }}
      onDecline={() => {
        respondSupplement(booking.id, false)
        clearSupplementAlert()
      }}
    />
  )
}
