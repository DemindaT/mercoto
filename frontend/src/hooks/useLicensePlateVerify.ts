import { useEffect, useState } from 'react'

export type PlateVerifyStatus = 'idle' | 'checking' | 'available' | 'exists'

type CheckPlate = (registration: string) => 'available' | 'exists'

const MIN_PLATE_LENGTH = 4

export function useLicensePlateVerify(
  registration: string,
  checkPlate: CheckPlate,
) {
  const [plateStatus, setPlateStatus] = useState<PlateVerifyStatus>('idle')
  const [transferRequested, setTransferRequested] = useState(false)

  useEffect(() => {
    const plate = registration.trim()
    if (plate.length < MIN_PLATE_LENGTH) {
      setPlateStatus('idle')
      setTransferRequested(false)
      return
    }

    setPlateStatus('checking')
    const timer = window.setTimeout(() => {
      setPlateStatus(checkPlate(plate))
      setTransferRequested(false)
    }, 450)

    return () => window.clearTimeout(timer)
  }, [registration, checkPlate])

  return {
    plateStatus,
    transferRequested,
    setTransferRequested,
    plateReady: plateStatus === 'available' || (plateStatus === 'exists' && transferRequested),
  }
}
