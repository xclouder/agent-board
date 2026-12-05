import { PAIRING_INPUT_MAX_CHARACTERS } from './mobile-pairing-protocol-limits'

export const PAIRING_LINK_BASE = 'agentboard://pair'

export function hasPairingLinkScheme(value: string): boolean {
  return /^(?:agentboard|orca):\/\//i.test(value)
}

export function extractPairingCodeFromUrl(url: string): string | null {
  if (url.length > PAIRING_INPUT_MAX_CHARACTERS) {
    return null
  }
  const trimmed = url.trim()
  const route = /^(?:agentboard|orca):\/\/pair\/?(?=[?#]|$)/i.exec(trimmed)
  if (!route) {
    return null
  }
  const suffix = trimmed.slice(route[0].length)
  const hashIndex = suffix.indexOf('#')
  const search = hashIndex === -1 ? suffix : suffix.slice(0, hashIndex)
  const code = new URLSearchParams(search).get('code')
  return code || (hashIndex === -1 ? null : suffix.slice(hashIndex + 1) || null)
}
