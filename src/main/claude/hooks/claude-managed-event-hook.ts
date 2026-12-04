import { hasManagedHookRegistration } from '../../agent-hooks/installation/commands/managed-hook-command-matching'
import { claudeManagedHookForms } from './claude-async-permission-request'
import { buildManagedCommandHook } from '../../agent-hooks/installation/configuration/hook-config-schema'
import type {
  HookCommandConfig,
  HooksConfig
} from '../../agent-hooks/installation/configuration/hook-config-schema'
import {
  CLAUDE_HOOK_SETTINGS,
  getManagedLifecycleHook,
  getRemoteManagedEventCommand,
  type NativeHookFormOptions
} from './hook-settings'
import { CLAUDE_PRE_TOOL_USE_ANSWER_WAIT_SECONDS } from './claude-hook-decision-script'

// Why 130 s: a worker's request waits up to Orca's 122 s hold, past Claude's own 2:00 auto-block.
const CLAUDE_PERMISSION_HOOK_TIMEOUT_SECONDS = 130
// Why 30 s: past the script's wait for Orca, a loaded host needs the rest to start and spool.
const CLAUDE_PRE_TOOL_USE_HOOK_TIMEOUT_SECONDS = CLAUDE_PRE_TOOL_USE_ANSWER_WAIT_SECONDS + 22

/** The managed entry for one Claude hook event; local POSIX PermissionRequest outlasts Orca's hold. */
export function getManagedEventHook(
  eventName: string,
  scriptPath: string,
  settings = CLAUDE_HOOK_SETTINGS,
  nativeHookPath: string | null = null,
  options: NativeHookFormOptions = {}
): HookCommandConfig {
  if (process.platform === 'win32') {
    return getManagedLifecycleHook(scriptPath, settings, nativeHookPath, options)
  }
  const hook = getPosixManagedEventHook(eventName, scriptPath)
  return eventName === 'PermissionRequest'
    ? { ...hook, timeout: CLAUDE_PERMISSION_HOOK_TIMEOUT_SECONDS }
    : hook
}

/** Forms an installed entry may take: the .cmd launcher, then the exe forms Orca has written. */
export function getInstalledManagedEventHookForms(
  eventName: string,
  scriptPath: string,
  settings: typeof CLAUDE_HOOK_SETTINGS,
  exePath: string | null
): HookCommandConfig[] {
  const form = (path: string | null, options: NativeHookFormOptions = {}): HookCommandConfig =>
    getManagedEventHook(eventName, scriptPath, settings, path, options)
  // An installed exec form proves its CLI accepted it, whatever the probe now reports.
  return exePath
    ? [
        form(null),
        form(exePath, { execForm: true }),
        form(exePath, { execForm: true, unguarded: true }),
        form(exePath)
      ]
    : [form(null)]
}

/** The POSIX managed entry, local or remote; PreToolUse outlasts the script's wait for Orca. */
export function getPosixManagedEventHook(eventName: string, scriptPath: string): HookCommandConfig {
  return buildManagedCommandHook(
    getRemoteManagedEventCommand(eventName, scriptPath),
    eventName === 'PreToolUse' ? CLAUDE_PRE_TOOL_USE_HOOK_TIMEOUT_SECONDS : undefined
  )
}

function hasSameManagedHookInvocation(
  actual: HookCommandConfig,
  expected: HookCommandConfig
): boolean {
  return (
    actual.command === expected.command &&
    actual.shell === expected.shell &&
    JSON.stringify(actual.args ?? []) === JSON.stringify(expected.args ?? [])
  )
}

/** Report the first matching invocation form per event, or list the event as missing. */
export function findManagedEventHookForms(
  config: HooksConfig,
  eventNames: string[],
  formsFor: (eventName: string) => HookCommandConfig[],
  scriptFileName: string
): { missing: string[]; matchedForms: number[]; managedHooksPresent: boolean } {
  const missing: string[] = []
  const matchedForms: number[] = []
  for (const eventName of eventNames) {
    const definitions = config.hooks?.[eventName]
    const hooks = Array.isArray(definitions)
      ? definitions.flatMap((definition) => definition.hooks ?? [])
      : []
    const form = claudeManagedHookForms(eventName, formsFor(eventName)).findIndex((expected) =>
      hooks.some((hook) => hasSameManagedHookInvocation(hook, expected))
    )
    if (form === -1) {
      missing.push(eventName)
    } else {
      matchedForms.push(form)
    }
  }
  return {
    missing,
    matchedForms,
    managedHooksPresent:
      matchedForms.length > 0 || hasManagedHookRegistration(config, scriptFileName)
  }
}
