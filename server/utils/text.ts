// Rendered HTML to plain text, shared by the search index and the docs meta descriptions.

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

// Tags that end a run of text. Every other tag is inline and joins its neighbours, so
// `<code>cargo build</code>)` stays `cargo build)` and `<strong>un</strong>usual` stays one word.
const BLOCK = /<\/?(?:p|div|li|ul|ol|h[1-6]|pre|blockquote|table|thead|tbody|tr|td|th|br|hr|dt|dd)\b[^>]*>/gi

/**
 * Drop every tag, then any `<` that still opens one (an unterminated `<script` at the end has no
 * `>` to match). Repeats until nothing changes, so no removal can leave a tag behind. A `<` that
 * opens nothing (`1 < 2`) stays; renderer output escapes text `<` as `&lt;` anyway.
 */
function stripTags(html: string): string {
  let out = html
  let prev: string
  do {
    prev = out
    out = out.replace(/<[^>]*>|<(?=[a-z/!?])/gi, '')
  } while (out !== prev)
  return out
}

/** Rendered HTML to plain text: tags dropped, image alt text kept, entities decoded, whitespace collapsed. */
export function htmlToText(html: string): string {
  return stripTags(html.replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/gi, ' $1 ').replace(BLOCK, ' '))
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === '#') {
        const code = e[1]?.toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : m
      }
      return ENTITIES[e.toLowerCase()] ?? m
    })
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * A meta description from rendered HTML: the text of the first paragraph with any content,
 * cut at a word boundary to at most `max` characters. Empty when the page has no paragraph.
 */
export function descriptionFromHtml(html: string, max = 160): string {
  for (const m of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = htmlToText(m[1]!)
    if (!text) continue
    if (text.length <= max) return text
    const cut = text.slice(0, max - 1)
    const space = cut.lastIndexOf(' ')
    return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.\-–—]+$/, '')}…`
  }
  return ''
}
