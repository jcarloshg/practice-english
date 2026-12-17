import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'

export function NotFound() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-[28px] leading-tight font-bold text-heading">Page not found</h1>
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-surface p-6">
        <p className="max-w-2xl text-text">We could not find this page. Check the address or go back to Home.</p>
        <Button asChild>
          <Link to="/home">Go to Home</Link>
        </Button>
      </div>
    </section>
  )
}
