/**
 * Title, description, canonical and the Open Graph twins for one page, in one place. The
 * canonical is the route path on the apex with no trailing slash except `/`, which is what the
 * sitemap lists and what `html_handling: drop-trailing-slash` serves. `error.vue` does not call
 * this: an error page has no canonical.
 */
export function usePageSeo(seo: { title: string | (() => string); description: string | (() => string); ogTitle?: string }) {
  const { siteUrl } = useRuntimeConfig().public
  const route = useRoute()
  const path = route.path === '/' ? '/' : route.path.replace(/\/+$/, '')
  const url = `${siteUrl}${path}`
  const value = (v: string | (() => string)) => (typeof v === 'function' ? v() : v)
  useSeoMeta({
    title: seo.title,
    description: seo.description,
    ogTitle: () => seo.ogTitle ?? `${value(seo.title)} · UltraLog`,
    ogDescription: seo.description,
    ogUrl: url,
  })
  useHead({ link: [{ rel: 'canonical', href: url }] })
}
