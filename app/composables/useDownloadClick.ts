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
  const { posthogKey, posthogHost } = useRuntimeConfig().public
  const visitor = useState<Visitor | null>('visitor', () => null)
  const route = useRoute()
  const started = ref<Platform | null>(null)

  function onDownload(asset: ReleaseAsset, version: string, placement: Placement) {
    capture(
      { key: posthogKey, host: posthogHost },
      'site_download_clicked',
      downloadProperties({ asset, version, placement, visitor: visitor.value, page: route.path }),
    )
    if (asset.platform) started.value = asset.platform
  }

  return { started, onDownload }
}
