import { stripCredentialsFromMessage } from '../../git/remotes/git-remote-error'
import { PAIRING_LINK_BASE } from '../pairing/pairing-link'

export const REDACTED_PAIRING_LINK = `${PAIRING_LINK_BASE}?code=[redacted]`

// Kept apart from the result diagnostics so browser bundles can redact without the pairing codec.
export function redactEphemeralVmRecipeDiagnosticText(text: string): string {
  if (!text) {
    return text
  }
  return stripCredentialsFromMessage(text)
    .replace(/(?:agentboard|orca):\/\/pair\/?[?#][^\s"'<>]*/gi, REDACTED_PAIRING_LINK)
    .replace(
      /("(?:pairingCode|deviceToken|publicKeyB64|token|secret|password|apiKey|accessToken|identityFile|identityAgent|proxyCommand)"\s*:\s*)"[^"]*"/gi,
      '$1"[redacted]"'
    )
}
