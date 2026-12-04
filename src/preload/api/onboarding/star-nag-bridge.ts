import type { PreloadApi } from '../../api-types'

const noop = () => {}
const resolved = () => Promise.resolve()

export const starNagApi = {
  onShow: () => noop,
  onHide: () => noop,
  dismiss: resolved,
  later: resolved,
  complete: resolved,
  disable: resolved,
  openWeb: resolved,
  starOrca: () => Promise.resolve(false),
  forceShow: resolved,
  agentValueMoment: () => Promise.resolve({ status: 'skipped' }),
  showAgentValueMoment: resolved,
  onboardingCompleted: resolved
} satisfies PreloadApi['starNag']
