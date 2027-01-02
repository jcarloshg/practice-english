import { BookOpen, Bot, ChartColumn, ChartColumnBig, ChartSpline, Dices, House, ListMusic, Shapes, type LucideIcon } from 'lucide-react'
import { distributions } from '../distributions/adapters/ui/catalog'
import { skills } from '../skills'

export type NavItem = { path: string; label: string; icon: LucideIcon; children?: NavItem[]; exact?: boolean }

const manageAudios: NavItem = { path: '/manage-audios', label: 'Manage audios', icon: ListMusic }
// Each distribution is a child of Distributions, which is current only on its own page.
const distributionsNav: NavItem = {
  path: '/distributions',
  label: 'Distributions',
  icon: ChartSpline,
  exact: true,
  children: distributions.map(({ path, name }) => ({ path, label: name.replace(' distribution', ''), icon: ChartColumnBig })),
}
// Manage audios is a child of Listening. A section without a title (Home) has no heading.
export const sections: { title?: string; items: NavItem[] }[] = [
  { items: [{ path: '/home', label: 'Home', icon: House }] },
  {
    title: 'English',
    items: [
      ...skills.map(({ path, label, icon, key }): NavItem => ({ path, label, icon, ...(key === 'listening' ? { children: [manageAudios] } : {}) })),
      { path: '/analysis', label: 'Analysis', icon: ChartColumn },
    ],
  },
  { title: 'AI', items: [{ path: '/analysis-models', label: 'Analysis models', icon: Bot }] },
  { title: 'Probability & Statistics', items: [{ path: '/probability', label: 'Probability basics', icon: Dices }, distributionsNav, { path: '/combinations', label: 'Combinations', icon: Shapes }, { path: '/glossary', label: 'Glossary', icon: BookOpen }] },
]

const all = (items: NavItem[]): NavItem[] => items.flatMap((item) => [item, ...all(item.children ?? [])])

/** The menu icon of a page, so its title shows the same one. */
export const navIcon = (path: string) => all(sections.flatMap((section) => section.items)).find((item) => item.path === path)?.icon
