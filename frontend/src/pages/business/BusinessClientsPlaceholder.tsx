export function BusinessClientsPlaceholder({ title, desc }: { title: string; desc: string }) {
  return (
    <>
      <h1 className="business-page-title">{title}</h1>
      <p className="business-page-desc">{desc}</p>
      <p className="text-sm text-[var(--biz-muted)]">Coming soon in this demo workspace.</p>
    </>
  )
}
