import { ConfigurePractice } from './application/configure-practice'
import { ListAudios } from './application/list-audios'
import { PausePractice } from './application/pause-practice'
import { PracticeRuntime } from './application/practice-runtime'
import { ResumePractice } from './application/resume-practice'
import { SelectAudio } from './application/select-audio'
import { StartPractice } from './application/start-practice'
import { BrowserTimer } from './adapters/browser-timer'
import { HtmlAudioPlayer } from './adapters/html-audio-player'
import { ViteAudioCatalog } from './adapters/vite-audio-catalog'
import type { AudioPracticeUseCases } from './ports/inbound/use-cases'

// The only place where adapters are wired into use cases.
export function createAudioPractice(): AudioPracticeUseCases {
  const files = import.meta.glob<string>('../assets/audios/*.m4a', {
    eager: true,
    query: '?url',
    import: 'default',
  })
  const catalog = new ViteAudioCatalog(files)
  const player = new HtmlAudioPlayer()
  const timer = new BrowserTimer()
  const runtime = new PracticeRuntime()

  return {
    listAudios: new ListAudios(catalog),
    selectAudio: new SelectAudio(player),
    configurePractice: new ConfigurePractice(),
    startPractice: new StartPractice(player, timer, runtime),
    pausePractice: new PausePractice(player, runtime),
    resumePractice: new ResumePractice(player, timer, runtime),
    onSessionChange: (listener) => runtime.subscribe((session) => listener(session.state)),
  }
}
