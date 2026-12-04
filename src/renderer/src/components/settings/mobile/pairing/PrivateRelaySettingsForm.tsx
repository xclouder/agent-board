import { useId, useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store'
import { cleanCloudServiceOrigin } from '../../../../../../shared/network/cloud-service-url'
import type { PrivateRelaySettings } from '../../../../../../shared/remote-runtime/relay/private-relay-settings'
import { Button } from '../../../ui/button'
import { Input } from '../../../ui/input'
import { Label } from '../../../ui/label'
import { SettingsGroupDisclosure } from '../../section-layout/SettingsGroupDisclosure'

const EMPTY_RELAY: PrivateRelaySettings = { relayDirectorUrl: '', credentialFile: '' }

export function PrivateRelaySettingsForm(): React.JSX.Element {
  const t = useTranslate()
  const saved = useAppStore((s) => s.settings?.mobilePrivateRelay) ?? EMPTY_RELAY
  const settingsLoaded = useAppStore((s) => s.settings !== null)
  const updateSettings = useAppStore((s) => s.updateSettingsOrThrow)
  const [draft, setDraft] = useState<PrivateRelaySettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<'url' | 'file' | 'save' | null>(null)
  const filePicker = useRef<HTMLInputElement>(null)
  const id = useId()
  const values = draft ?? saved
  const selectFile = window.api.fs.getPathForFile

  function edit(update: Partial<PrivateRelaySettings>): void {
    setDraft({ ...values, ...update })
    setError(null)
  }

  async function save(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (saving || !settingsLoaded || !draft) {
      return
    }
    const credentialFile = values.credentialFile.trim()
    const blank = !values.relayDirectorUrl.trim() && !credentialFile
    const relayDirectorUrl = cleanCloudServiceOrigin(values.relayDirectorUrl, false)
    if (!blank && !relayDirectorUrl) {
      setError('url')
      return
    }
    if (!blank && !credentialFile) {
      setError('file')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await updateSettings({
        mobilePrivateRelay: relayDirectorUrl ? { relayDirectorUrl, credentialFile } : null
      })
      setDraft(null)
      toast.success(
        t('settings.privateRelay.saved', 'Relay settings saved. Restart AgentBoard to apply them.')
      )
    } catch {
      setError('save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SettingsGroupDisclosure
      label={t('settings.privateRelay.configure', 'Configure private Relay')}
      flush
    >
      <form onSubmit={(event) => void save(event)}>
        <fieldset disabled={saving || !settingsLoaded} className="min-w-0 space-y-3 pb-3">
          <div className="space-y-2">
            <Label htmlFor={`${id}-url`}>
              {t('settings.privateRelay.address', 'Director URL')}
            </Label>
            <Input
              id={`${id}-url`}
              value={values.relayDirectorUrl}
              onChange={(event) => edit({ relayDirectorUrl: event.target.value })}
              placeholder={t(
                'settings.privateRelay.addressPlaceholder',
                'https://relay.example.com'
              )}
              aria-invalid={error === 'url'}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${id}-file`}>
              {t('settings.privateRelay.credentialFile', 'Host token file')}
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id={`${id}-file`}
                value={values.credentialFile}
                onChange={(event) => edit({ credentialFile: event.target.value })}
                aria-invalid={error === 'file'}
                autoComplete="off"
                spellCheck={false}
              />
              {selectFile ? (
                <>
                  <input
                    ref={filePicker}
                    type="file"
                    hidden
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0]
                      const path = file ? selectFile(file) : ''
                      if (path) {
                        edit({ credentialFile: path })
                      }
                      event.currentTarget.value = ''
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => filePicker.current?.click()}
                  >
                    {t('settings.privateRelay.browse', 'Browse')}
                  </Button>
                </>
              ) : null}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {t(
              'settings.privateRelay.restartHelp',
              'Use a token issued for this Relay host ID. Changes take effect after a restart.'
            )}
          </p>
          {error ? (
            <p role="alert" className="text-xs text-destructive">
              {error === 'url'
                ? t(
                    'settings.privateRelay.invalidUrl',
                    'Enter an HTTPS address with no path, such as https://relay.example.com.'
                  )
                : error === 'file'
                  ? t(
                      'settings.privateRelay.missingFile',
                      'Choose the host token file or enter its full path.'
                    )
                  : t(
                      'settings.privateRelay.saveFailed',
                      'Could not save. Check that the token file path is absolute and try again.'
                    )}
            </p>
          ) : null}
          <Button type="submit" size="sm" disabled={!draft}>
            {t('settings.privateRelay.save', 'Save Relay settings')}
          </Button>
        </fieldset>
      </form>
    </SettingsGroupDisclosure>
  )
}
