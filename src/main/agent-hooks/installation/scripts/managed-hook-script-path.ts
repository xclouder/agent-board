import { homedir } from 'node:os'
import { join, posix } from 'node:path'
import { AGENTBOARD_HOME_DIR } from '../../../../shared/app-lifecycle/identity/product-brand'

// Parallel AgentBoard instances use the same user-wide script directory.
export function getSharedManagedScriptPath(scriptFileName: string): string {
  return join(homedir(), AGENTBOARD_HOME_DIR, 'agent-hooks', scriptFileName)
}

export function getRemoteManagedScriptPath(home: string, scriptFileName: string): string {
  return posix.join(home || '/', AGENTBOARD_HOME_DIR, 'agent-hooks', scriptFileName)
}
