import { createMemoryHistory, createRootRoute, createRoute, createRouter, redirect, type RouterHistory } from '@tanstack/react-router'
import App from '../App'
import { ManageAudiosPage } from '../audio-management/adapters/ui/ManageAudiosPage'
import { ListeningPage } from '../audio-practice/adapters/ui/ListeningPage'
import { HomePage } from '../home/adapters/ui/HomePage'
import { WritePage } from '../writing/adapters/ui/WritePage'
import { skills } from '../skills'
import { NotFound } from './NotFound'
import { RouteError } from './RouteError'
import { validateListeningSearch, validateWriteSearch } from './search-schemas'
import { SkillPage } from './SkillPage'

const rootRoute = createRootRoute({ component: App })

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/home', replace: true })
  },
})
const talkRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/talk',
  beforeLoad: () => {
    throw redirect({ to: '/speak', replace: true })
  },
})
const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/home', component: HomePage })
const listeningRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/listening',
  validateSearch: validateListeningSearch,
  component: function ListeningRoute() {
    const { audio } = listeningRoute.useSearch()
    return <ListeningPage requestedId={audio} />
  },
})
const manageAudiosRoute = createRoute({ getParentRoute: () => rootRoute, path: '/manage-audios', component: ManageAudiosPage })

const writeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/write',
  validateSearch: validateWriteSearch,
  component: function WriteRoute() {
    const { session } = writeRoute.useSearch()
    const navigate = writeRoute.useNavigate()
    return (
      <WritePage
        sessionId={session}
        onOpenSession={(id) => navigate({ search: { session: id } })}
        onClearSession={() => navigate({ search: {} })}
      />
    )
  },
})

const placeholderPaths = ['/read', '/speak'] as const
const placeholderRoutes = placeholderPaths.map((path) =>
  createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: () => <SkillPage title={skills.find((skill) => skill.path === path)?.label ?? path} />,
  }),
)

const routeTree = rootRoute.addChildren([indexRoute, talkRoute, homeRoute, listeningRoute, manageAudiosRoute, writeRoute, ...placeholderRoutes])

/** Builds the router. Only the composition root (and tests) call it; pass a memory history to test. */
export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    history,
    defaultNotFoundComponent: NotFound,
    defaultErrorComponent: RouteError,
    defaultPreload: 'intent',
  })
}

export function createTestRouter(path: string) {
  return createAppRouter(createMemoryHistory({ initialEntries: [path] }))
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
