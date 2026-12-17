import { ConfigurePractice } from './application/configure-practice'
import { GetAudio } from './application/get-audio'
import { ListAudios } from './application/list-audios'
import { LoadWaveform } from './application/load-waveform'
import { PausePractice } from './application/pause-practice'
import { PracticeRuntime } from './application/practice-runtime'
import { RegisterWordClick } from './application/register-word-click'
import { ResumePractice } from './application/resume-practice'
import { SelectAudio } from './application/select-audio'
import { SetPlaybackRate } from './application/set-playback-rate'
import { StartPractice } from './application/start-practice'
import { StopPractice } from './application/stop-practice'
import { UpdatePractice } from './application/update-practice'
import { BrowserTimer } from './adapters/browser-timer'
import { HtmlAudioPlayer } from './adapters/html-audio-player'
import { ApiAudioCatalog } from './adapters/api-audio-catalog'
import { ApiWordClickGateway } from './adapters/api-word-click-gateway'
import { WebAudioWaveformSource } from './adapters/web-audio-waveform-source'
import type { AudioPracticeUseCases } from './ports/inbound/use-cases'

// The only place where adapters are wired into use cases.
export function createAudioPractice(): AudioPracticeUseCases {
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
  const catalog = new ApiAudioCatalog(apiUrl)
  const player = new HtmlAudioPlayer()
  const timer = new BrowserTimer()
  const runtime = new PracticeRuntime()

  return {
    listAudios: new ListAudios(catalog),
    getAudio: new GetAudio(catalog),
    selectAudio: new SelectAudio(player, runtime),
    loadWaveform: new LoadWaveform(new WebAudioWaveformSource()),
    configurePractice: new ConfigurePractice(),
    startPractice: new StartPractice(player, timer, runtime),
    pausePractice: new PausePractice(player, runtime),
    resumePractice: new ResumePractice(player, timer, runtime),
    registerWordClick: new RegisterWordClick(new ApiWordClickGateway(apiUrl)),
    setPlaybackRate: new SetPlaybackRate(player, runtime),
    updatePractice: new UpdatePractice(runtime),
    stopPractice: new StopPractice(player, runtime),
    onSessionChange: (listener) => runtime.subscribe((session) => listener(session.state)),
  }
}
