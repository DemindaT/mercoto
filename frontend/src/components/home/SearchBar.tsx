import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarIcon, ChevronDownIcon, LocationIcon, SearchIcon } from '../icons'
import { DEFAULT_LOCATION, LOCATION_OPTIONS, TREATMENT_OPTIONS } from '../../data/searchOptions'
import { DateTimeSelector } from './DateTimeSelector'

type Props = {
  initialQ?: string
  initialLocation?: string
  initialDate?: string
  initialTime?: string
  /** Compact pill for global header */
  variant?: 'default' | 'header'
}

const fieldClass =
  'min-w-0 flex-1 border-none bg-transparent p-0 text-sm font-medium text-brand-black outline-none focus:ring-0 sm:text-sm'

const headerSegmentClass =
  'relative flex min-h-[40px] min-w-0 flex-1 items-center px-3 py-1.5 sm:px-4'

const homeFieldClass =
  'search-bar-field search-bar-segment flex min-h-12 min-w-0 flex-1 items-center gap-2 px-3 py-2 sm:min-h-[44px] sm:gap-2 sm:px-3 sm:py-2'

const homeIconClass = 'search-bar-field-icon h-5 w-5 shrink-0 sm:h-5 sm:w-5'

const selectClass =
  'header-search-select w-full cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium text-brand-black outline-none'

export function SearchBar({
  initialQ = '',
  initialLocation = DEFAULT_LOCATION,
  initialDate = '',
  initialTime = '',
  variant = 'default',
}: Props) {
  const navigate = useNavigate()
  const [service, setService] = useState(initialQ)
  const [location, setLocation] = useState(initialLocation || DEFAULT_LOCATION)
  const [date, setDate] = useState(initialDate)
  const [time, setTime] = useState(initialTime || 'Any time')

  useEffect(() => {
    setService(initialQ)
    setLocation(initialLocation || DEFAULT_LOCATION)
    setDate(initialDate)
    setTime(initialTime || 'Any time')
  }, [initialQ, initialLocation, initialDate, initialTime])

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (service.trim()) params.set('q', service.trim())
    if (location.trim()) params.set('location', location.trim())
    if (date) params.set('date', date)
    if (time && time !== 'Any time') params.set('time', time)
    navigate(`/search${params.toString() ? `?${params}` : ''}`)
  }

  const isHeader = variant === 'header'

  const treatmentValue =
    TREATMENT_OPTIONS.find((o) => o.value === service)?.value ?? ''

  const locationValue =
    LOCATION_OPTIONS.find((o) => o.value === location)?.value ?? DEFAULT_LOCATION

  const treatmentField = (
    <div
      className={
        isHeader
          ? `${headerSegmentClass} border-r border-brand-gray-200 sm:max-w-[34%]`
          : homeFieldClass
      }
    >
      {!isHeader && <SearchIcon className={homeIconClass} />}
      <div className="relative min-w-0 flex-1">
        <select
          className={isHeader ? selectClass : `${fieldClass} w-full cursor-pointer appearance-none pr-6`}
          value={treatmentValue}
          onChange={(e) => setService(e.target.value)}
          aria-label="Service type"
        >
          {TREATMENT_OPTIONS.map((opt) => (
            <option key={opt.label} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-gray-500" />
      </div>
    </div>
  )

  const locationField = (
    <div
      className={
        isHeader
          ? `${headerSegmentClass} border-r border-brand-gray-200 sm:max-w-[30%]`
          : homeFieldClass
      }
    >
      {!isHeader && <LocationIcon className={homeIconClass} />}
      <div className="relative min-w-0 flex-1">
        <select
          className={isHeader ? selectClass : `${fieldClass} w-full cursor-pointer appearance-none pr-6`}
          value={locationValue}
          onChange={(e) => setLocation(e.target.value)}
          aria-label="Location"
        >
          {LOCATION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-gray-500" />
      </div>
    </div>
  )

  const dateField = (
    <div
      className={
        isHeader
          ? `${headerSegmentClass} relative min-w-[28%] max-sm:min-w-[120px]`
          : `${homeFieldClass} relative`
      }
    >
      {!isHeader && <CalendarIcon className={homeIconClass} />}
      <DateTimeSelector
        date={date}
        time={time}
        compact={isHeader}
        onChange={(d, t) => {
          setDate(d)
          setTime(t || 'Any time')
        }}
      />
    </div>
  )

  const submitButton = isHeader ? (
    <button
      type="submit"
      aria-label="Search"
      className="m-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-black text-white transition-colors hover:bg-brand-gray-700"
    >
      <SearchIcon className="h-4 w-4 text-white" />
    </button>
  ) : (
    <button type="submit" className="search-bar-submit search-bar-submit--cta shrink-0">
      Search
    </button>
  )

  return (
    <form
      className={
        isHeader
          ? 'header-search-bar w-full'
          : 'search-bar search-bar-home relative z-20 mx-auto mb-4 w-[94%] max-w-[24rem] sm:mb-8 sm:w-full sm:max-w-4xl'
      }
      onSubmit={(e) => {
        e.preventDefault()
        handleSearch()
      }}
    >
      {isHeader ? (
        <div className="header-search-pill flex items-center overflow-hidden rounded-full border border-brand-gray-200 bg-white shadow-search">
          {treatmentField}
          {locationField}
          {dateField}
          {submitButton}
        </div>
      ) : (
        <div className="search-bar-glow">
          <div className="search-bar-pill-inner">
            {treatmentField}
            {locationField}
            {dateField}
            {submitButton}
          </div>
        </div>
      )}
    </form>
  )
}
