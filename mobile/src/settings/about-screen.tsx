import type { ReactNode } from 'react'
import { View, Text } from 'react-native'
import { PRODUCT_NAME } from '../../../src/shared/app-lifecycle/identity/product-brand'
import { OrcaLogo } from '../components/icons/OrcaLogo'
import { useMobileTranslation } from '../i18n/use-mobile-translation'
import { spacing, type, typography } from '../theme/mobile-theme'
import { themedStyleSheet, useThemedStyles } from '../theme/themed-styles'
import { SettingsScreen } from './settings-screen-frame'

export default function AboutScreen({
  onBack,
  versionLabel,
  children
}: {
  onBack: () => void
  openExternal: (url: string) => Promise<unknown>
  versionLabel: string
  children?: ReactNode
}) {
  const t = useMobileTranslation()
  const styles = useThemedStyles(stylesSheet)

  return (
    <SettingsScreen title={t('settings.aboutScreen.title', 'About')} onBack={onBack}>
      <View style={styles.brand}>
        <OrcaLogo size={28} />
        <Text style={styles.brandName}>{PRODUCT_NAME}</Text>
      </View>

      {children}

      <Text style={styles.versionText}>{versionLabel}</Text>
    </SettingsScreen>
  )
}

const stylesSheet = themedStyleSheet((colors) => ({
  brand: {
    alignItems: 'center',
    paddingVertical: spacing.xl
  },
  brandName: {
    ...type.pageTitle,
    color: colors.textPrimary,
    marginTop: spacing.sm
  },
  versionText: {
    marginTop: spacing.lg,
    textAlign: 'center',
    fontSize: typography.metaSize,
    color: colors.textMuted
  }
}))
