import { Link } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'

type Props = {
  title: string
  description?: string
}

export function PlaceholderPage({ title, description }: Props) {
  return (
    <PageLayout>
      <div className="mx-auto max-w-lg px-4 pb-16 pt-8 text-center">
        <h1 className="page-title">{title}</h1>
        <p className="mt-2 text-sm text-brand-gray-500">
          {description ?? 'This section is coming soon.'}
        </p>
        <Link to="/" className="mt-8 inline-block text-brand-primary hover:underline">
          Back to home
        </Link>
      </div>
    </PageLayout>
  )
}
