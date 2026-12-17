import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'

export function NotFound() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <div className="flex flex-col items-start gap-4 rounded-xl border bg-card text-card-foreground shadow-sm p-6">
        <p className="max-w-2xl text-foreground">We could not find this page. Check the address or go back to Home.</p>
        <Button asChild>
          <Link to="/home">Go to Home</Link>
        </Button>
      </div>
    </section>
  )
}
