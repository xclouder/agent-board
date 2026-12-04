export const PRODUCT_NAME = 'AgentBoard'
export const PRODUCT_RELEASE_REPOSITORY = 'xclouder/agent-board'
export const PRODUCT_RELEASES_URL = `https://github.com/${PRODUCT_RELEASE_REPOSITORY}/releases`
export const PRODUCT_LATEST_RELEASE_DOWNLOAD_URL = `${PRODUCT_RELEASES_URL}/latest/download`
export const AGENTBOARD_HOME_DIR = '.agent-board'
export const DESKTOP_APP_ID = 'dev.agentboard.desktop'
export const DEV_PROFILE_DIR = 'orca-dev-agentboard-fork'

// Brand display copy before interpolation, preserving command names and executable paths.
export function brandProductCopy(copy: string): string {
  return copy.replace(/\b(?:Orca|ORCA)\b(?!\.exe\b)/g, PRODUCT_NAME)
}
