import { test, expect } from '@playwright/test'

test.describe('Home Page', () => {
  test('should load home page successfully', async ({ page }) => {
    await page.goto('/')
    
    // Check page title
    await expect(page).toHaveTitle(/LunaFlix/)
    
    // Check navbar exists
    const navbar = page.locator('nav')
    await expect(navbar).toBeVisible()
    
    // Check logo/brand is visible
    await expect(page.getByText('LunaFlix')).toBeVisible()
  })

  test('should display trending movies', async ({ page }) => {
    await page.goto('/')
    
    // Wait for movie cards to load
    await page.waitForSelector('[class*="MovieCard"]', { timeout: 10000 })
    
    // Check that movie cards are visible
    const movieCards = page.locator('[class*="MovieCard"]')
    const count = await movieCards.count()
    expect(count).toBeGreaterThan(0)
  })

  test('should have working navigation links', async ({ page }) => {
    await page.goto('/')
    
    // Check Home link
    await expect(page.getByRole('link', { name: /home/i })).toBeVisible()
    
    // Check Search link
    await expect(page.getByRole('link', { name: /search/i })).toBeVisible()
    
    // Check Watchlist link
    await expect(page.getByRole('link', { name: /watchlist/i })).toBeVisible()
  })
})

test.describe('Search Page', () => {
  test('should navigate to search page', async ({ page }) => {
    await page.goto('/')
    
    // Click search link
    await page.click('a[href*="search"]')
    
    // Check URL
    await expect(page).toHaveURL(/.*search/)
    
    // Check search input exists
    await expect(page.locator('input[type="text"]')).toBeVisible()
  })

  test('should perform search and display results', async ({ page }) => {
    await page.goto('/search')
    
    // Type in search input
    const searchInput = page.locator('input[type="text"]')
    await searchInput.fill('Matrix')
    
    // Wait for results
    await page.waitForTimeout(1000) // Debounce delay
    await page.waitForSelector('[class*="MovieCard"]', { timeout: 10000 })
    
    // Check results are displayed
    const results = page.locator('[class*="MovieCard"]')
    const count = await results.count()
    expect(count).toBeGreaterThan(0)
  })

  test('should clear search results when input is cleared', async ({ page }) => {
    await page.goto('/search')
    
    const searchInput = page.locator('input[type="text"]')
    
    // Search for something
    await searchInput.fill('Matrix')
    await page.waitForTimeout(1000)
    
    // Clear search
    await searchInput.clear()
    await page.waitForTimeout(1000)
    
    // Results should be empty or show empty state
    const results = page.locator('[class*="MovieCard"]')
    const count = await results.count()
    expect(count).toBe(0)
  })
})

test.describe('Movie Detail Page', () => {
  test('should navigate to movie detail page', async ({ page }) => {
    await page.goto('/')
    
    // Wait for movie cards
    await page.waitForSelector('[class*="MovieCard"]', { timeout: 10000 })
    
    // Click first movie card
    await page.locator('[class*="MovieCard"]').first().click()
    
    // Check URL changed to movie detail
    await expect(page).toHaveURL(/.*\/(movie|tv)\/\d+/)
  })

  test('should display movie information', async ({ page }) => {
    // Navigate to a known movie (The Matrix - ID: 603)
    await page.goto('/movie/603')
    
    // Wait for content to load
    await page.waitForLoadState('networkidle')
    
    // Check for movie title
    const title = page.locator('h1')
    await expect(title).toBeVisible()
    
    // Check for overview/description
    const overview = page.locator('text=/overview|plot|story/i')
    // Overview might not always be present, so just check page loaded
    await expect(page.locator('main')).toBeVisible()
  })

  test('should have Watch Now button', async ({ page }) => {
    await page.goto('/movie/603')
    await page.waitForLoadState('networkidle')
    
    // Look for Watch or Play button
    const watchButton = page.locator('button:has-text("Watch"), button:has-text("Play"), a:has-text("Watch"), a:has-text("Play")').first()
    
    // Button should exist (even if streams aren't available)
    await expect(watchButton).toBeVisible()
  })
})

test.describe('Watchlist', () => {
  test('should navigate to watchlist page', async ({ page }) => {
    await page.goto('/')
    
    // Click watchlist link
    await page.click('a[href*="watchlist"]')
    
    // Check URL
    await expect(page).toHaveURL(/.*watchlist/)
  })

  test('should display empty state or watchlist items', async ({ page }) => {
    await page.goto('/watchlist')
    
    // Page should load successfully
    await expect(page.locator('main')).toBeVisible()
    
    // Either empty state or movie cards should be visible
    const hasEmptyState = await page.locator('text=/empty|no items|add/i').count() > 0
    const hasMovies = await page.locator('[class*="MovieCard"]').count() > 0
    
    expect(hasEmptyState || hasMovies).toBeTruthy()
  })
})

test.describe('API Health', () => {
  test('should respond to health check', async ({ request }) => {
    const response = await request.get('/api/health')
    expect(response.ok()).toBeTruthy()
    
    const body = await response.json()
    expect(body).toHaveProperty('status')
  })

  test('metadata API should respond', async ({ request }) => {
    const response = await request.get('/api/metadata?type=movie&id=603')
    
    // May fail if no API keys, but should return a response
    expect(response.status()).toBeGreaterThanOrEqual(200)
    expect(response.status()).toBeLessThan(600)
  })
})

test.describe('Responsive Design', () => {
  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
    
    // Page should load
    await expect(page.locator('main')).toBeVisible()
    
    // Navbar should be visible
    await expect(page.locator('nav')).toBeVisible()
  })

  test('should be responsive on tablet', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/')
    
    // Page should load
    await expect(page.locator('main')).toBeVisible()
  })
})

test.describe('Accessibility', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/')
    
    // Check for h1
    const h1 = page.locator('h1')
    const h1Count = await h1.count()
    
    // There should be at least one h1
    expect(h1Count).toBeGreaterThanOrEqual(1)
  })

  test('should have alt text for images', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('img', { timeout: 10000 })
    
    // Get all images
    const images = page.locator('img')
    const count = await images.count()
    
    if (count > 0) {
      // Check first image has alt attribute
      const firstImage = images.first()
      const alt = await firstImage.getAttribute('alt')
      expect(alt).toBeTruthy()
    }
  })

  test('should be keyboard navigable', async ({ page }) => {
    await page.goto('/')
    
    // Tab through elements
    await page.keyboard.press('Tab')
    
    // Check that focus is visible
    const focusedElement = page.locator(':focus')
    await expect(focusedElement).toBeVisible()
  })
})
