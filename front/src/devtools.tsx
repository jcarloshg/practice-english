import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import type { AnyRouter } from '@tanstack/react-router'

/** Loaded only in development (TS-025); the production bundle never imports this file. */
export default function Devtools({ router }: { router: AnyRouter }) {
  return (
    <>
      <ReactQueryDevtools buttonPosition="top-right" />
      <TanStackRouterDevtools router={router} position="top-right" toggleButtonProps={{ style: { marginRight: 64 } }} />
    </>
  )
}
