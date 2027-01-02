import { createMemoryHistory, createRootRoute, createRoute, createRouter, redirect, type RouterHistory } from '@tanstack/react-router'
import App from '../App'
import { ManageAudiosPage } from '../audio-management/adapters/ui/ManageAudiosPage'
import { BernoulliPage } from '../distributions/adapters/ui/BernoulliPage'
import { BinomialPage } from '../distributions/adapters/ui/BinomialPage'
import { CombinationsPage } from '../combinations/adapters/ui/CombinationsPage'
import { ProbabilityPage } from '../probability/adapters/ui/ProbabilityPage'
import { GlossaryPage } from '../glossary/adapters/ui/GlossaryPage'
import { DistributionsPage } from '../distributions/adapters/ui/DistributionsPage'
import { ListeningPage } from '../audio-practice/adapters/ui/ListeningPage'
import { HomePage } from '../home/adapters/ui/HomePage'
import { AnalysisPage } from '../writing/adapters/ui/AnalysisPage'
import { ModelAnalysisPage } from '../model-analysis/adapters/ui/ModelAnalysisPage'
import { WriteHomePage } from '../writing/adapters/ui/WriteHomePage'
import { parseParts } from '../writing/domain/parts-of-speech'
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

const analysisRoute = createRoute({ getParentRoute: () => rootRoute, path: '/analysis', component: AnalysisPage })

const modelAnalysisRoute = createRoute({ getParentRoute: () => rootRoute, path: '/analysis-models', component: ModelAnalysisPage })

const distributionsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/distributions', component: DistributionsPage })
const bernoulliRoute = createRoute({ getParentRoute: () => rootRoute, path: '/distributions/bernoulli', component: BernoulliPage })
const binomialRoute = createRoute({ getParentRoute: () => rootRoute, path: '/distributions/binomial', component: BinomialPage })
const combinationsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/combinations', component: CombinationsPage })
const probabilityRoute = createRoute({ getParentRoute: () => rootRoute, path: '/probability', component: ProbabilityPage })
const glossaryRoute = createRoute({ getParentRoute: () => rootRoute, path: '/glossary', component: GlossaryPage })

// /write is the home (the list of practiced sentences); the chat lives at /write/practice (f14 ADR-001).
const writeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/write',
  component: function WriteHomeRoute() {
    const navigate = writeRoute.useNavigate()
    return (
      <WriteHomePage
        onNewPractice={() => navigate({ to: '/write/practice', search: {} })}
        onOpenSession={(session) => navigate({ to: '/write/practice', search: { session } })}
        onOpenPart={(key) => navigate({ to: '/write/practice', search: { parts: key } })}
      />
    )
  },
})
const writePracticeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/write/practice',
  validateSearch: validateWriteSearch,
  component: function WritePracticeRoute() {
    const { session, parts } = writePracticeRoute.useSearch()
    const navigate = writePracticeRoute.useNavigate()
    return (
      <WritePage
        sessionId={session}
        onOpenSession={(id) => navigate({ search: { session: id } })}
        onClearSession={() => navigate({ search: {} })}
        onBack={() => navigate({ to: '/write' })}
        parts={parseParts(parts)}
        onChangeParts={(next) => navigate({ search: { parts: next.join(',') }, replace: true })}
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

const routeTree = rootRoute.addChildren([indexRoute, talkRoute, homeRoute, listeningRoute, manageAudiosRoute, writeRoute, writePracticeRoute, analysisRoute, modelAnalysisRoute, distributionsRoute, bernoulliRoute, binomialRoute, combinationsRoute, glossaryRoute, probabilityRoute, ...placeholderRoutes])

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
