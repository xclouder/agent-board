type ConnectionDiagnosticsSubmission = {
  report: string
  appVersion: string
  platform: string
}

type ConnectionDiagnosticsSubmissionResult = { ok: true } | { ok: false; error: string }

/** A fresh report plus the incident it describes, so a stale send can be dropped. */
export type ConnectionDiagnosticsReport = ConnectionDiagnosticsSubmission & {
  incidentId: string | null
}

export interface DiagnosticsDeviceOperations {
  report(): Promise<ConnectionDiagnosticsReport>
  submit?(
    submission: ConnectionDiagnosticsSubmission
  ): Promise<ConnectionDiagnosticsSubmissionResult>
}
