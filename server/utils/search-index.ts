import type { SearchEntry } from '../../shared/types/site'
import { htmlToText } from './text'
import { docsPath, listWikiFiles, renderWikiPage, type WikiFile } from './wiki'

// Headings as renderWikiPage writes them (server/utils/markdown.ts): `<h2 id="...">...</h2>`.
const HEADING = /<h([23]) id="([^"]*)">([\s\S]*?)<\/h\1>/g

/**
 * One page split into sections at its h2 and h3 headings, using the ids the page itself renders,
 * so every result anchor lands on a real heading. h4 and below stay in their parent's text.
 */
export function pageSections(file: WikiFile): SearchEntry[] {
  const page = renderWikiPage(file)
  if (!page) return []
  const base = docsPath(file)
  const matches = [...page.html.matchAll(HEADING)]
  const out: SearchEntry[] = []
  const intro = htmlToText(page.html.slice(0, matches[0]?.index ?? page.html.length))
  if (intro || !matches.length) out.push({ path: base, page: page.title, heading: null, text: intro })
  matches.forEach((m, i) => {
    const bodyStart = m.index + m[0].length
    const bodyEnd = matches[i + 1]?.index ?? page.html.length
    const id = htmlToText(m[2]!)
    out.push({
      path: `${base}#${encodeURIComponent(id)}`,
      page: page.title,
      heading: htmlToText(m[3]!),
      text: htmlToText(page.html.slice(bodyStart, bodyEnd)),
    })
  })
  return out
}

/** Every docs section, Home first, then the other pages in file order. */
export function buildSearchIndex(): SearchEntry[] {
  const files = listWikiFiles().sort((a, b) => Number(!!a.slug) - Number(!!b.slug))
  return files.flatMap(pageSections)
}
