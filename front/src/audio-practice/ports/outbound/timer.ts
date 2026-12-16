export interface Timer {
  wait(seconds: number, signal: AbortSignal): Promise<'elapsed' | 'aborted'>
}
