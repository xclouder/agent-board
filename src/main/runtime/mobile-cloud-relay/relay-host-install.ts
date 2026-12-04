// The cloud relay on any host: the desktop app, Electron `orca serve` and orcad.
import { getSelfHostedRelayConfig } from './authentication/self-hosted-relay'
import type { OrcaRuntimeRpcServer } from '../rpc/server/runtime-rpc'
import type { MobileRelayStatusPublisher } from '../../../shared/remote-runtime/relay/mobile-relay-status'
import type { PrivateRelaySettings } from '../../../shared/remote-runtime/relay/private-relay-settings'
import type { DesktopRelayService } from './desktop-relay-service'
import { createDesktopRelayServiceInstaller } from './desktop-relay-service-installer'

export type RelayHostOptions = {
  runtimeRpc: OrcaRuntimeRpcServer
  /** This host's own data folder and pairing keys. */
  userDataPath: string
  appVersion: string
  privateRelaySettings?: PrivateRelaySettings | null
  // App-owned fetchers must not run ahead of the persisted proxy.
  whenNetworkReady: Promise<unknown>
  /** Quitting or relaunching: nothing new starts. */
  isFenced: () => boolean
  onStatus: MobileRelayStatusPublisher
}

export type RelayHost = {
  configured: boolean
  /** Quit or relaunch: close now without looking like a sign-out. */
  fence: () => void
  /** Sleep can expire the token with no retry timer; wake is the recovery opportunity. */
  ensureLive: () => void
  /** Stops timers, for a host that stops without exiting. */
  stop: () => void
}

/** Starts once RPC has its pairing identity; retries installation on pairing demand. */
export function installRelayHost(options: RelayHostOptions): RelayHost {
  const authConfig = getSelfHostedRelayConfig(options.privateRelaySettings)
  let service: DesktopRelayService | null = null
  const installer = createDesktopRelayServiceInstaller({
    runtimeRpc: options.runtimeRpc,
    whenNetworkReady: options.whenNetworkReady,
    isFenced: options.isFenced,
    create: async () => {
      if (!authConfig) {
        return null
      }
      const { DesktopRelayService } = await import('./desktop-relay-service')
      return new DesktopRelayService({
        authConfig,
        userDataPath: options.userDataPath,
        appVersion: options.appVersion,
        runtimeRpc: options.runtimeRpc,
        onStatus: options.onStatus
      })
    },
    onInstalled: (installed) => {
      service = installed
    }
  })
  options.runtimeRpc.setMobileRelayPairingProviderInstaller(() => installer.ensure())
  void installer.ensure()
  return {
    configured: authConfig !== null,
    fence: () => service?.fenceAndCloseNow(),
    ensureLive: () => service?.ensureLive(),
    stop: () => {
      options.runtimeRpc.setMobileRelayPairingProviderInstaller(null)
      options.runtimeRpc.setMobileRelayPairingProvider(null)
      service?.stop()
    }
  }
}
