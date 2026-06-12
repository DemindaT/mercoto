import { useEffect, useState } from 'react'

export function AppointmentCounter() {
  const [count, setCount] = useState(46)

  useEffect(() => {
    const id = window.setInterval(() => {
      setCount((c) => c + 2)
    }, 500)
    return () => window.clearInterval(id)
  }, [])

  return (
    <p className="mx-auto mb-4 max-w-3xl px-2 text-xs leading-relaxed text-brand-gray-700 sm:mb-10 sm:px-0 sm:text-lg">
      <span className="font-bold">{count.toLocaleString()}</span> appointments booked today
    </p>
  )
}
