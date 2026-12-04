import type { MobileRelayStatusDetail } from '../../../shared/remote-runtime/relay/mobile-relay-status'
import { getSelfHostedRelayConfig } from '../../runtime/mobile-cloud-relay/authentication/self-hosted-relay'
import { deriveRelayHostId } from '../../runtime/mobile-cloud-relay/director/relay-http-client'
import { mainProcessState as state } from '../main-process-state'

export function getDesktopRelayStatus(): MobileRelayStatusDetail {
  const keypair = state.core.runtimeRpc?.getE2EEKeypair()
  return {
    ...state.core.desktopRelayStatus,
    configured: getSelfHostedRelayConfig() !== null,
    ...(keypair ? { hostId: deriveRelayHostId(keypair.publicKey) } : {})
  }
}

export function publishDesktopRelayStatus(
  status: MobileRelayStatusDetail['status'],
  cellUrl?: string,
  clockOffsetMs?: number
): void {
  state.core.desktopRelayStatus = {
    status,
    ...(cellUrl === undefined ? {} : { cellUrl }),
    ...(clockOffsetMs === undefined ? {} : { clockOffsetMs })
  }
  state.mainWindow?.webContents.send('mobile:relayStatusChanged', getDesktopRelayStatus())
}
