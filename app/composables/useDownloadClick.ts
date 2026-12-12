import type { Platform, ReleaseAsset } from '#shared/types/site'
import type { Visitor } from '~/utils/platform'
import { capture, downloadProperties, type Placement } from '~/utils/track'

/**
 * Click handler for a build link: sends `site_download_clicked` and remembers which OS was
 * downloaded, so the component can show that OS's next steps. State is per component, so the
 * hero and the cards on `/` each open their own panel. The link's default action (the download)
 * is never prevented.
 */
export function useDownloadClick() {
  const { posthogKey, posthogHost, siteUrl } = useRuntimeConfig().public
  const visitor = useState<Visitor | null>('visitor', () => null)
  const route = useRoute()
  const started = ref<Platform | null>(null)
  // The link that opened the panel: Close removes its own button, so focus goes back here.
  let trigger: HTMLElement | null = null

  function onDownload(asset: ReleaseAsset, version: string, placement: Placement, event?: Event) {
    trigger = event?.currentTarget instanceof HTMLElement ? event.currentTarget : null
    capture(
      { key: posthogKey, host: posthogHost, siteUrl },
      'site_download_clicked',
      downloadProperties({ asset, version, placement, visitor: visitor.value, page: route.path }),
    )
    if (asset.platform) started.value = asset.platform
  }

  function close() {
    started.value = null
    trigger?.focus()
  }

  return { started, onDownload, close }
}
