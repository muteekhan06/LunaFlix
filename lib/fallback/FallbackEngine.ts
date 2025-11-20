import Redis from '../cache/redisClient'
import PostHog from '../analytics/posthog'

type Source<T> = {
  name: string
  limit?: number
  fetch: () => Promise<T>
}

class FallbackEngine {
  // Try sources in order. Use Redis to check simple rate/circuit state and record successes/fails.
  async get<T>(sources: Array<Source<T>>): Promise<T> {
    const errors: Array<{ name: string; error: any }> = []
    for (const src of sources) {
      try {
        // check cooldown (circuit breaker)
        const isCooldown = await Redis.getCooldown(src.name)
        if (isCooldown) {
          PostHog.capture('fallback.skip_cooldown', { source: src.name })
          continue
        }

        const rate = await Redis.getRate(src.name)
        if (src.limit && rate >= src.limit) {
          // skip source if over limit
          PostHog.capture('fallback.skip_rate_limit', { source: src.name, rate })
          continue
        }

        const data = await src.fetch()
        await Redis.incrSuccess(src.name)
        PostHog.capture('fallback.success', { source: src.name })
        return data
      } catch (err) {
        errors.push({ name: src.name, error: String(err) })
        await Redis.incrFail(src.name)
        PostHog.capture('fallback.fail', { source: src.name, error: String(err) })
        // if failures exceed threshold, set cooldown
        try {
          const fails = await Redis.getFails(src.name)
          const FAIL_THRESHOLD = 3
          const COOLDOWN_SECONDS = 60 // 1 minute cooldown; tune for production
          if (fails >= FAIL_THRESHOLD) {
            await Redis.setCooldown(src.name, COOLDOWN_SECONDS)
            PostHog.capture('fallback.cooldown_set', { source: src.name, fails, cooldown: COOLDOWN_SECONDS })
          }
        } catch (e) {
          // ignore Redis analysis errors
        }
        // continue to next source
      }
    }
    PostHog.capture('fallback.exhausted', { tried: errors.map(e => e.name), errors })
    throw new Error('All APIs exhausted')
  }
}

export default new FallbackEngine()
