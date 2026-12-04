import { useTranslate } from '@/i18n/use-translate'

export function MobileAndroidInstallHelp(): React.JSX.Element {
  const t = useTranslate()
  return (
    <p className="text-xs text-muted-foreground">
      {t(
        'settings.mobile.androidInstallHelp',
        'Open the downloaded APK on your phone to install it.'
      )}
    </p>
  )
}
