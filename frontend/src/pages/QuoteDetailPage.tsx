import { Navigate, useParams } from 'react-router-dom'

/** Legacy route — open quotation in Activity preview panel */
export function QuoteDetailPage() {
  const { id } = useParams<{ id: string }>()
  if (!id) return <Navigate to="/appointments?tab=quotations" replace />
  return <Navigate to={`/appointments?tab=quotations&quote=${id}`} replace />
}
