import { SearchableSetting } from '../section-layout/SearchableSetting'
import { SettingsGroup } from '../section-layout/SettingsGroup'
import { SettingsSwitchRow } from '../form-controls/SettingsFormControls'
import { MobilePane } from './MobilePane'
import {
  getMobileOverviewSearchEntry,
  getMobileSidebarShortcutSearchEntry
} from './mobile-settings-search'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import { MobileRelayBetaNotice } from '../../mobile/pairing/MobileRelayBetaNotice'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'
import { PRODUCT_RELEASES_URL } from '../../../../../shared/app-lifecycle/identity/product-brand'

export function MobileSettingsPane(): React.JSX.Element {
  const t = useTranslate()
  const showMobileButton = useAppStore((s) => s.settings?.showMobileButton === true)
  const updateSettings = useAppStore((s) => s.updateSettings)

  return (
    <div className="space-y-8">
      <SettingsGroup>
        <SearchableSetting
          title={t('auto.components.settings.MobileSettingsPane.e7a3ae8c4e', 'Mobile')}
          description={t(
            'auto.components.settings.MobileSettingsPane.174f4a3c6d',
            'Control terminals and agents from your phone.'
          )}
          keywords={getMobileOverviewSearchEntry().keywords}
          className="py-3"
        >
          <div className="space-y-2 text-xs text-muted-foreground">
            <p>
              {t(
                'settings.mobile.installFromReleases',
                'Install AgentBoard Mobile from the project releases, then pair below.'
              )}{' '}
              <button
                type="button"
                onClick={(event) => openAppHttpLink(PRODUCT_RELEASES_URL, { event })}
                className="cursor-pointer underline underline-offset-2 hover:text-foreground"
              >
                {t('settings.mobile.openReleases', 'Open releases')}
              </button>
            </p>
            <MobileRelayBetaNotice />
          </div>
        </SearchableSetting>

        <SearchableSetting
          title={t(
            'auto.components.settings.MobileSettingsPane.49089c92b3',
            'Show Orca Mobile button'
          )}
          description={t(
            'auto.components.settings.MobileSettingsPane.682293cadf',
            'Show the Orca Mobile button at the top of the left sidebar.'
          )}
          keywords={getMobileSidebarShortcutSearchEntry().keywords}
        >
          {/* Why: the in-page removal toast points users to Settings > Mobile. */}
          <SettingsSwitchRow
            label={t(
              'auto.components.settings.MobileSettingsPane.49089c92b3',
              'Show Orca Mobile button'
            )}
            description={t(
              'auto.components.settings.MobileSettingsPane.d4f2b65f30',
              'Show the Orca Mobile shortcut in the sidebar.'
            )}
            checked={showMobileButton}
            onChange={() => updateSettings({ showMobileButton: !showMobileButton })}
          />
        </SearchableSetting>
      </SettingsGroup>

      <SettingsGroup>
        <MobilePane />
      </SettingsGroup>
    </div>
  )
}
