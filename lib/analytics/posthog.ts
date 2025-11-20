const POSTHOG_KEY = process.env.POSTHOG_KEY
const POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://app.posthog.com'

function capture(event: string, props?: Record<string, any>) {
  // Minimal stub: if POSTHOG_KEY is present, attempt a server-side capture via the PostHog REST API
  if (!POSTHOG_KEY) {
    // no-op in dev
    // console.debug('PostHog stub capture', event, props)
    return
  }

  try {
    // We don't import posthog-js here to avoid client bundling issues; use server-side REST call
    fetch(`${POSTHOG_HOST}/capture/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: POSTHOG_KEY, event, properties: props || {} })
    }).catch(() => {})
  } catch (e) {
    // swallow
  }
}

export default { capture }
