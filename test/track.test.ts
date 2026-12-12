import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReleaseAsset } from '#shared/types/site'
import { capture, DOWNLOAD_EVENT_KEYS, downloadProperties } from '../app/utils/track'

const asset: ReleaseAsset = {
  name: 'ultralog-windows.zip',
  url: 'https://github.com/ClassicMiniDIY/UltraLog/releases/download/v3.5.1/ultralog-windows.zip',
  size: 1,
  sha256: null,
  platform: 'windows',
  arch: 'x86-64',
  kind: '.zip',
}

describe('downloadProperties', () => {
  it('carries exactly the pinned keys and no identifying data', () => {
    const props = downloadProperties({
      asset,
      version: 'v3.5.1',
      placement: 'hero',
      visitor: { platform: 'windows', arch: null },
      page: '/',
    })
    // A new key must be a decision: add it to DOWNLOAD_EVENT_KEYS and to the privacy note.
    expect(Object.keys(props).sort()).toEqual([...DOWNLOAD_EVENT_KEYS].sort())
    expect(props).toEqual({
      $process_person_profile: false,
      platform: 'windows',
      arch: 'x86-64',
      version: 'v3.5.1',
      asset: 'ultralog-windows.zip',
      placement: 'hero',
      page: '/',
      detected_platform: 'windows',
      detected_arch: null,
    })
  })
})

describe('capture', () => {
  const fetchMock = vi.fn(() => Promise.resolve(new Response('{}')))
  const nav = { doNotTrack: null as string | null, globalPrivacyControl: undefined as boolean | undefined }

  beforeEach(() => {
    fetchMock.mockClear()
    nav.doNotTrack = null
    nav.globalPrivacyControl = undefined
    vi.stubGlobal('window', {})
    vi.stubGlobal('navigator', nav)
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  const config = { key: 'phc_test', host: 'https://ph.example.test/' }

  it('posts one text/plain keepalive request with no credentials', () => {
    capture(config, 'site_download_clicked', { a: 1 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://ph.example.test/i/v0/e/')
    expect(init).toMatchObject({ method: 'POST', keepalive: true, credentials: 'omit', headers: { 'content-type': 'text/plain' } })
    const body = JSON.parse(init.body as string)
    expect(Object.keys(body).sort()).toEqual(['api_key', 'distinct_id', 'event', 'properties', 'timestamp'])
    expect(body).toMatchObject({ api_key: 'phc_test', event: 'site_download_clicked', properties: { a: 1 } })
  })

  it('keeps one id for the page load', () => {
    capture(config, 'e', {})
    capture(config, 'e', {})
    const ids = fetchMock.mock.calls.map((c) => JSON.parse((c as unknown as [string, RequestInit])[1].body as string).distinct_id)
    expect(ids[0]).toBe(ids[1])
  })

  it.each([
    ['no key', { key: '', host: config.host }, () => {}],
    ['Do Not Track', config, () => (nav.doNotTrack = '1')],
    ['Global Privacy Control', config, () => (nav.globalPrivacyControl = true)],
  ])('sends nothing with %s', (_, cfg, setup) => {
    setup()
    capture(cfg, 'e', {})
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing on the server (prerender)', () => {
    vi.stubGlobal('window', undefined)
    capture(config, 'e', {})
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('never throws when fetch throws', () => {
    vi.stubGlobal('fetch', () => {
      throw new TypeError('blocked')
    })
    expect(() => capture(config, 'e', {})).not.toThrow()
  })
})
