import { useEffect, useId, useRef, useState } from 'react'
import type { Vehicle } from '../../data/vehicles'

type Props = {
  vehicles: Vehicle[]
  value: string
  onChange: (id: string) => void
}

export function VehicleChipSelect({ vehicles, value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const selected = vehicles.find((v) => v.id === value) ?? vehicles[0]

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  if (vehicles.length === 0) {
    return (
      <p className="rounded-xl border-2 border-dashed border-brand-gray-200 px-4 py-3 text-sm text-brand-gray-600">
        Add a vehicle in your Digital Glovebox.
      </p>
    )
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        className="flex w-full items-center gap-3 rounded-xl border-2 border-brand-gray-200 bg-white px-4 py-3 text-left shadow-sm transition-colors hover:border-brand-primary/40 hover:bg-brand-gray-50/80 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        onClick={() => setOpen((o) => !o)}
      >
        {selected ? (
          <span className="min-w-0 flex-1 truncate font-bold text-brand-black">
            {selected.brand} {selected.model}
          </span>
        ) : (
          <span className="flex-1 text-sm text-brand-gray-500">Select vehicle</span>
        )}
        <span
          className={`shrink-0 text-brand-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden
        >
          ↓
        </span>
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-brand-gray-200 bg-white py-1 shadow-lg"
        >
          {vehicles.map((v) => (
            <li key={v.id} role="option" aria-selected={v.id === value}>
              <button
                type="button"
                className={`flex w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-brand-gray-50 ${
                  v.id === value ? 'bg-brand-primary/5' : ''
                }`}
                onClick={() => {
                  onChange(v.id)
                  setOpen(false)
                }}
              >
                <span>
                  <span className="font-bold text-brand-black">
                    {v.brand} {v.model}
                  </span>
                  <span className="block text-xs text-brand-gray-500">{v.registration}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
