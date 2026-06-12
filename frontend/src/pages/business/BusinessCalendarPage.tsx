import { BusinessCalendarView } from '../../components/business/calendar/BusinessCalendarView'
import { BusinessCalendarProvider } from '../../context/BusinessCalendarContext'

export function BusinessCalendarPage() {
  return (
    <BusinessCalendarProvider>
      <BusinessCalendarView />
    </BusinessCalendarProvider>
  )
}
