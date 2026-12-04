export function isOrcaHostedUrl(value: string | URL): boolean {
  try {
    const url = new URL(value)
    const host = url.hostname.toLowerCase().replace(/\.+$/, '')
    if (
      ['orca.dev', 'onorca.dev'].some((domain) => host === domain || host.endsWith(`.${domain}`))
    ) {
      return true
    }
    const segments = decodeURIComponent(url.pathname).toLowerCase().split('/').filter(Boolean)
    const ownerIndex = host === 'api.github.com' && segments[0] === 'repos' ? 1 : 0
    return (
      ['github.com', 'api.github.com', 'raw.githubusercontent.com', 'codeload.github.com'].includes(
        host
      ) &&
      segments[ownerIndex] === 'stablyai' &&
      /^orca(?:[.-]|$)/.test(segments[ownerIndex + 1] ?? '')
    )
  } catch {
    return false
  }
}
