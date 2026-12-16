export function Message({ text, tone = 'error' }: { text: string; tone?: 'error' | 'info' }) {
  const color = tone === 'error' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg px-4 py-2 ${color}`}>
      {text}
    </p>
  )
}
