import { Navigate, useParams } from 'react-router-dom'

/** Legacy route — scheduling is inline in Activity quotation preview */
export function QuoteSchedulePage() {
  const { id } = useParams<{ id: string }>()
  if (!id) return <Navigate to="/appointments?tab=quotations" replace />
  return <Navigate to={`/appointments?tab=quotations&quote=${id}`} replace />
}
