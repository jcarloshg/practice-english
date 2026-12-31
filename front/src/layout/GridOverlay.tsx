/**
 * Design aid: the layout columns drawn over the page, aligned with the content container. 12 columns on
 * desktop, 8 on tablet and 4 on mobile (CP-012). Decorative, and it never blocks clicks.
 */
export function GridOverlay({ width = 'mx-auto max-w-5xl' }: { width?: string }) {
  return (
    <div data-testid="grid-overlay" aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 px-4 md:px-8">
      <div className={`${width} grid h-full grid-cols-4 gap-4 md:grid-cols-8 md:gap-6 lg:grid-cols-12`}>
        {Array.from({ length: 12 }, (_, index) => (
          <div
            key={index}
            className={`border-x border-primary/20 bg-primary/10 ${index >= 8 ? 'hidden lg:block' : index >= 4 ? 'hidden md:block' : ''}`}
          />
        ))}
      </div>
    </div>
  )
}
