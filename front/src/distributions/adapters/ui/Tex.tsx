import katex from 'katex'
import 'katex/dist/katex.min.css'

/**
 * A formula typeset with KaTeX. It also writes MathML, which is what screen readers read.
 * The source is built from the page's own numbers, never from text the user typed.
 */
export function Tex({ children }: { children: string }) {
  return <span className="block" dangerouslySetInnerHTML={{ __html: katex.renderToString(children, { displayMode: true, output: 'htmlAndMathml' }) }} />
}
