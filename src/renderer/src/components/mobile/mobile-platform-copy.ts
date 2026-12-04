import { translate } from '@/i18n/i18n'
import type { Translate } from '@/i18n/use-translate'
import { PRODUCT_RELEASES_URL } from '../../../../shared/app-lifecycle/identity/product-brand'

export function getInstallCopy(t: Translate = translate): { ctaLabel: string; url: string } {
  return {
    ctaLabel: t('settings.mobile.openReleases', 'Open releases'),
    url: PRODUCT_RELEASES_URL
  }
}
