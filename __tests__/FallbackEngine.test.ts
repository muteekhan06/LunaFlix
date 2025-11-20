import FallbackEngine from '../lib/fallback/FallbackEngine'

// Mock small sources
const successSource = {
  name: 'success',
  fetch: async () => ({ provider: 'success', data: { value: 1 } })
}

const failSource = {
  name: 'fail',
  fetch: async () => {
    throw new Error('fail')
  }
}

describe('FallbackEngine', () => {
  test('returns first successful source', async () => {
    const result = await FallbackEngine.get([successSource, failSource])
    expect(result.provider).toBe('success')
  })

  test('falls back to next source when first fails', async () => {
    const result = await FallbackEngine.get([failSource, successSource])
    expect(result.provider).toBe('success')
  })
})
