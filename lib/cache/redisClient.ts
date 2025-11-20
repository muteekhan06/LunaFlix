// Redis client with Upstash REST fallback and in-memory fallback for dev
// Environment variables supported (preferred): UPSTASH_REST_URL, UPSTASH_REST_TOKEN
// Also accepts REDIS_URL for compatibility (not parsed here).

const UPSTASH_REST_URL = process.env.UPSTASH_REST_URL || ''
const UPSTASH_REST_TOKEN = process.env.UPSTASH_REST_TOKEN || ''

type Store = Map<string, number>
const memoryStore: Store = new Map()

function useUpstash() {
  return !!(UPSTASH_REST_URL && UPSTASH_REST_TOKEN)
}

async function upstashRequest(command: string, ...args: any[]) {
  // Upstash REST API supports POST to /command with JSON body: { cmd: ["INCR", "key"] }
  const body = { cmd: [command, ...args] }
  const res = await fetch(UPSTASH_REST_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_REST_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error(`Upstash request failed ${res.status}`)
  return res.json()
}

export async function getRate(key: string): Promise<number> {
  if (useUpstash()) {
    try {
      const r = await upstashRequest('GET', key)
      // Upstash returns array [value] or error; normalize
      const val = Array.isArray(r) ? Number(r[0] ?? 0) : Number(r.result ?? 0)
      return isNaN(val) ? 0 : val
    } catch (e) {
      return memoryStore.get(key) ?? 0
    }
  }
  return memoryStore.get(key) ?? 0
}

export async function incrSuccess(key: string): Promise<void> {
  const successKey = `${key}:success`
  if (useUpstash()) {
    try {
      await upstashRequest('INCR', successKey)
      // Optionally set TTL to window in production
      return
    } catch (e) {
      memoryStore.set(successKey, (memoryStore.get(successKey) ?? 0) + 1)
      return
    }
  }
  memoryStore.set(successKey, (memoryStore.get(successKey) ?? 0) + 1)
}

export async function incrFail(key: string): Promise<void> {
  const failKey = `${key}:fail`
  if (useUpstash()) {
    try {
      await upstashRequest('INCR', failKey)
      return
    } catch (e) {
      memoryStore.set(failKey, (memoryStore.get(failKey) ?? 0) + 1)
      return
    }
  }
  memoryStore.set(failKey, (memoryStore.get(failKey) ?? 0) + 1)
}

export async function getFails(key: string): Promise<number> {
  const failKey = `${key}:fail`
  if (useUpstash()) {
    try {
      const r = await upstashRequest('GET', failKey)
      const val = Array.isArray(r) ? Number(r[0] ?? 0) : Number(r.result ?? 0)
      return isNaN(val) ? 0 : val
    } catch (e) {
      return memoryStore.get(failKey) ?? 0
    }
  }
  return memoryStore.get(failKey) ?? 0
}

export async function setCooldown(key: string, seconds: number): Promise<void> {
  const cdKey = `${key}:cd`
  if (useUpstash()) {
    try {
      // SET cdKey 1 EX seconds
      await upstashRequest('SET', cdKey, '1')
      await upstashRequest('EXPIRE', cdKey, seconds)
      return
    } catch (e) {
      memoryStore.set(cdKey, Date.now() + seconds * 1000)
      return
    }
  }
  memoryStore.set(cdKey, Date.now() + seconds * 1000)
}

export async function getCooldown(key: string): Promise<boolean> {
  const cdKey = `${key}:cd`
  if (useUpstash()) {
    try {
      const r = await upstashRequest('GET', cdKey)
      const val = Array.isArray(r) ? r[0] : r.result
      return !!val
    } catch (e) {
      const v = memoryStore.get(cdKey)
      if (!v) return false
      return v > Date.now()
    }
  }
  const v = memoryStore.get(cdKey)
  if (!v) return false
  return v > Date.now()
}

export default { getRate, incrSuccess, incrFail, getFails, setCooldown, getCooldown }
