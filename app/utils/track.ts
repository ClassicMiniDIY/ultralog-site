import type { Arch, Platform, ReleaseAsset } from '#shared/types/site'
import type { Visitor } from './platform'

// Cookieless download-click events for PostHog's capture API. No SDK: one keepalive POST per
// click. Nothing is written to cookies or storage. The id lives in module memory, so it changes
// on every full page load and cannot follow a visitor across visits.

/** Where on the site the clicked link sits. */
export type Placement = 'hero' | 'hero-alt' | 'card' | 'card-alt' | 'table'

export interface DownloadClick {
  asset: ReleaseAsset
  version: string
  placement: Placement
  visitor: Visitor | null
  /** `route.path`: the page, never a query string or hash. */
  page: string
}

/** The only keys a download event may carry. `test/track.test.ts` pins this list. */
export const DOWNLOAD_EVENT_KEYS = [
  '$process_person_profile',
  'platform',
  'arch',
  'version',
  'asset',
  'placement',
  'page',
  'detected_platform',
  'detected_arch',
] as const

export type DownloadProperties = Record<(typeof DOWNLOAD_EVENT_KEYS)[number], string | boolean | null>

export function downloadProperties(click: DownloadClick): DownloadProperties {
  return {
    // Anonymous event: PostHog creates no person profile for it.
    $process_person_profile: false,
    platform: click.asset.platform satisfies Platform | null,
    arch: click.asset.arch satisfies Arch | null,
    version: click.version,
    asset: click.asset.name,
    placement: click.placement,
    page: click.page,
    detected_platform: click.visitor?.platform ?? null,
    detected_arch: click.visitor?.arch ?? null,
  }
}

let pageId: string | null = null
function anonymousId(): string {
  pageId ??= crypto.randomUUID()
  return pageId
}

export interface CaptureConfig {
  key: string
  host: string
}

/**
 * Send one event. Does nothing when the key is empty, during prerender, or when the browser
 * says Do Not Track / Global Privacy Control. Never throws: a failed beacon must not stop a download.
 */
export function capture(config: CaptureConfig, event: string, properties: Record<string, unknown>): void {
  if (!config.key || !config.host || typeof window === 'undefined') return
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return
  const body = JSON.stringify({
    api_key: config.key,
    event,
    distinct_id: anonymousId(),
    timestamp: new Date().toISOString(),
    properties,
  })
  try {
    // text/plain keeps this a CORS "simple" request (no preflight); PostHog parses the JSON body.
    // keepalive lets the request finish while the browser starts the download.
    void fetch(`${config.host.replace(/\/$/, '')}/i/v0/e/`, {
      method: 'POST',
      body,
      keepalive: true,
      credentials: 'omit',
      headers: { 'content-type': 'text/plain' },
    }).catch(() => {})
  } catch {
    // fetch itself unavailable or refused.
  }
}
