export default function FrontendLoading() {
  return (
    <div
      className="container-wide py-16 sm:py-24"
      role="status"
      aria-live="polite"
      aria-label="Đang tải nội dung"
    >
      <div className="max-w-2xl space-y-4">
        <div className="h-4 w-36 animate-pulse rounded bg-brand-olive/45" />
        <div className="h-12 w-3/4 animate-pulse rounded-md bg-brand-forest/15" />
        <div className="h-5 w-full animate-pulse rounded bg-brand-ink/10" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-brand-ink/10" />
      </div>
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-[var(--radius-card)] bg-brand-olive/25"
          />
        ))}
      </div>
    </div>
  )
}
