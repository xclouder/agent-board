import type { Session } from 'electron'
import type { NetworkProxySettings } from '../../shared/network/network-proxy'
import { isOrcaHostedUrl } from '../../shared/network/orca-hosted-url'

/** Desktop uses Chromium session/proxy state and user agent; headless hosts use Node/environment defaults.
 * Callers must consume or cancel response bodies: unread undici bodies can crash the process. */

export type MainHttpClient = {
  fetch(url: string, init?: RequestInit): Promise<Response>
  /** Desktop only: route one request through `proxy` instead of the app-wide proxy policy. */
  fetchThroughProxy?(
    proxy: NetworkProxySettings,
    url: string,
    init?: RequestInit
  ): Promise<Response>
  proxySession(): Session | null
  partitionSession?(partition: string): Session
}

const nodeHttpClient: MainHttpClient = {
  fetch: (url, init) => globalThis.fetch(url, init),
  proxySession: () => null
}

let current: MainHttpClient = guardHttpClient(nodeHttpClient)

export function setMainHttpClient(client: MainHttpClient | null): void {
  current = guardHttpClient(client ?? nodeHttpClient)
}

export function getMainHttpClient(): MainHttpClient {
  return current
}

function guardHttpClient(client: MainHttpClient): MainHttpClient {
  return {
    ...client,
    fetch: async (url, init) => {
      if (isOrcaHostedUrl(url)) {
        throw new Error('Upstream service disabled')
      }
      return client.fetch(url, init)
    },
    ...(client.fetchThroughProxy
      ? {
          fetchThroughProxy: async (proxy, url, init) => {
            if (isOrcaHostedUrl(url)) {
              throw new Error('Upstream service disabled')
            }
            return client.fetchThroughProxy!(proxy, url, init)
          }
        }
      : {})
  }
}

export function requirePartitionSession(partition: string, providerLabel: string): Session {
  const client = getMainHttpClient()
  if (!client.partitionSession) {
    throw new Error(
      `${providerLabel} usage from a session cookie needs the Orca desktop app and is not available on this server`
    )
  }
  return client.partitionSession(partition)
}
