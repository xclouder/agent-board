export const PRODUCT_NAME = 'AgentBoard'
export const AGENTBOARD_HOME_DIR = '.agent-board'
export const DESKTOP_APP_ID = 'dev.agentboard.desktop'
export const DEV_PROFILE_DIR = 'orca-dev-agentboard-fork'

// The hosted Orca services retain their names. Other product copy is branded before interpolation.
export function brandProductCopy(copy: string): string {
  return copy.replace(/\b(?:Orca(?! (?:Cloud|Relay|Account)\b)|ORCA)\b/g, PRODUCT_NAME)
}
