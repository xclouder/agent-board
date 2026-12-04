import { readFile } from 'node:fs/promises'
import { isAbsolute } from 'node:path'
import { cleanCloudServiceOrigin } from '../../../../shared/network/cloud-service-url'
import type { PrivateRelaySettings } from '../../../../shared/remote-runtime/relay/private-relay-settings'
import type { OrcaCloudAuthConfig } from '../../../orca-profiles/cloud-auth/profile-cloud-auth-config'

export type RelayHostConfig = OrcaCloudAuthConfig | PrivateRelaySettings

export function normalizePrivateRelaySettings(value: unknown): PrivateRelaySettings | null {
  if (!value || typeof value !== 'object') {
    return null
  }
  const url = 'relayDirectorUrl' in value ? value.relayDirectorUrl : undefined
  const path = 'credentialFile' in value ? value.credentialFile : undefined
  const relayDirectorUrl = typeof url === 'string' ? cleanCloudServiceOrigin(url, false) : null
  const credentialFile = typeof path === 'string' ? path.trim() : ''
  return relayDirectorUrl && isAbsolute(credentialFile) && !credentialFile.includes('\0')
    ? { relayDirectorUrl, credentialFile }
    : null
}

export function getSelfHostedRelayConfig(
  saved?: PrivateRelaySettings | null,
  env = process.env
): PrivateRelaySettings | null {
  const relayDirectorUrl = cleanCloudServiceOrigin(env.ORCA_RELAY_URL, true)
  const credentialFile = env.AGENTBOARD_RELAY_TOKEN_FILE?.trim()
  return relayDirectorUrl && credentialFile
    ? { relayDirectorUrl, credentialFile }
    : normalizePrivateRelaySettings(saved)
}

export function readRelayControlToken(relayToken: string, hostId: string) {
  if (relayToken.length > 8192 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(relayToken)) {
    throw new Error('invalid_relay_token')
  }
  const claims: {
    relayHostId?: string
    purpose?: string
    sub?: string
    prof?: string
    org?: string
    exp?: number
  } = JSON.parse(Buffer.from(relayToken.split('.')[1]!, 'base64url').toString('utf8'))
  const safeIdentity = (value: unknown): value is string =>
    typeof value === 'string' && value.length > 0 && !value.includes('\0')
  if (
    !claims ||
    claims.relayHostId !== hostId ||
    claims.purpose !== 'host-control' ||
    !safeIdentity(claims.sub) ||
    !safeIdentity(claims.prof) ||
    (claims.org !== undefined && !safeIdentity(claims.org)) ||
    !Number.isSafeInteger(claims.exp) ||
    claims.exp! * 1000 <= Date.now()
  ) {
    throw new Error('invalid_or_expired_relay_token')
  }
  // Claims guide lifecycle and expiry locally. The Relay verifies the signature and host binding.
  return {
    relayToken,
    expiresAt: claims.exp! * 1000,
    identity: { userId: claims.sub, profileId: claims.prof, organizationId: claims.org ?? '' }
  }
}

export async function readSelfHostedRelayContext(config: PrivateRelaySettings, hostId: string) {
  try {
    const token = (await readFile(config.credentialFile, 'utf8')).trim()
    const { identity } = readRelayControlToken(token, hostId)
    return { identity, accessToken: token, relayEntitled: true }
  } catch {
    return null
  }
}
