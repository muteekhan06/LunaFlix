# Contributing to LunaFlix

Thank you for your interest in contributing to LunaFlix! This document provides guidelines and instructions for contributing.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Project Structure](#project-structure)

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Respect differing viewpoints and experiences

## Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn
- Git
- Code editor (VS Code recommended)

### Setup Development Environment

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/lunaflix.git
   cd lunaflix
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your API keys
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open http://localhost:3000**

### Get API Keys (for testing)

Follow the [DEPLOYMENT.md](./DEPLOYMENT.md) guide to obtain free API keys for:
- TMDB (required)
- OMDb (optional)
- YouTube Data API (optional)
- Supabase (for auth features)
- Upstash Redis (for caching features)

## Development Workflow

### Branch Strategy

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Urgent production fixes

### Creating a Feature Branch

```bash
git checkout -b feature/my-new-feature
```

### Making Changes

1. Write code following our [coding standards](#coding-standards)
2. Add tests for new functionality
3. Run tests locally: `npm test`
4. Run linter: `npm run lint`
5. Test the UI manually in browser

### Commit Messages

Follow conventional commits:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```bash
git commit -m "feat(player): add HLS.js video player support"
git commit -m "fix(api): handle rate limit errors gracefully"
git commit -m "docs(readme): update installation instructions"
```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Define proper types (avoid `any` when possible)
- Use interfaces for object shapes
- Export types that may be reused

**Good:**
```typescript
interface Movie {
  id: string
  title: string
  overview: string
}

export async function fetchMovie(id: string): Promise<Movie> {
  // implementation
}
```

**Avoid:**
```typescript
function fetchMovie(id: any): any {
  // implementation
}
```

### React Components

- Use functional components with hooks
- Mark client components with `'use client'`
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks

**Component structure:**
```typescript
'use client' // if needed
import { useState, useEffect } from 'react'

interface Props {
  movie: Movie
}

export default function MovieCard({ movie }: Props) {
  // State and hooks
  const [isLiked, setIsLiked] = useState(false)

  // Effects
  useEffect(() => {
    // side effects
  }, [])

  // Handlers
  const handleLike = () => {
    setIsLiked(!isLiked)
  }

  // Render
  return (
    <div>
      {/* JSX */}
    </div>
  )
}
```

### File Organization

- One component per file
- Co-locate tests with components (`Component.test.tsx`)
- Use index files for cleaner imports
- Group related files in folders

### Naming Conventions

- **Components**: PascalCase (`MovieCard.tsx`)
- **Utilities**: camelCase (`fetchMetadata.ts`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **CSS classes**: kebab-case or Tailwind utilities

### Styling

- Prefer Tailwind CSS utility classes
- Use Tailwind's design tokens (colors, spacing)
- Extract repeated patterns into components
- Maintain cinematic theme: `#0A0A0A` background, `#00D4FF` accent

**Example:**
```tsx
<div className="bg-black/30 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:border-[#00D4FF]/50 transition">
  {/* content */}
</div>
```

### API Routes

- Use Next.js 14 App Router conventions
- Return consistent JSON structures
- Handle errors gracefully
- Add proper TypeScript types

**Example:**
```typescript
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'ID required' },
        { status: 400 }
      )
    }

    const data = await fetchData(id)
    return NextResponse.json(data)

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

## Testing Guidelines

### Unit Tests (Jest)

- Test utility functions and business logic
- Test custom hooks
- Test API clients
- Aim for 80%+ code coverage

**Example:**
```typescript
// lib/utils/formatDate.test.ts
import { formatDate } from './formatDate'

describe('formatDate', () => {
  test('formats ISO date correctly', () => {
    expect(formatDate('2025-10-28')).toBe('Oct 28, 2025')
  })

  test('handles invalid dates', () => {
    expect(formatDate('invalid')).toBe('Invalid Date')
  })
})
```

### Integration Tests

- Test API routes
- Test database interactions
- Test third-party API integrations

### E2E Tests (Playwright)

- Test critical user flows
- Test across browsers
- Test responsive layouts
- Test accessibility

**Example:**
```typescript
// e2e/search.spec.ts
import { test, expect } from '@playwright/test'

test('search for movies', async ({ page }) => {
  await page.goto('/search')
  await page.fill('input[type="text"]', 'Matrix')
  await page.waitForSelector('[class*="MovieCard"]')
  
  const results = page.locator('[class*="MovieCard"]')
  expect(await results.count()).toBeGreaterThan(0)
})
```

### Running Tests

```bash
# Unit tests
npm test

# Unit tests in watch mode
npm test -- --watch

# E2E tests
npm run test:e2e

# E2E tests with UI
npm run test:e2e:ui

# All tests
npm test && npm run test:e2e
```

## Pull Request Process

### Before Submitting

- [ ] Code follows style guidelines
- [ ] Tests added for new functionality
- [ ] All tests pass locally
- [ ] No linter errors
- [ ] Documentation updated (if needed)
- [ ] Self-review completed

### Submitting PR

1. **Push your branch**
   ```bash
   git push origin feature/my-new-feature
   ```

2. **Create PR on GitHub**
   - Use descriptive title
   - Fill out PR template
   - Link related issues
   - Add screenshots for UI changes

3. **PR Template**
   ```markdown
   ## Description
   Brief description of changes

   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update

   ## Testing
   - [ ] Unit tests pass
   - [ ] E2E tests pass
   - [ ] Manual testing completed

   ## Screenshots (if applicable)
   [Add screenshots]

   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] Self-review completed
   - [ ] Comments added for complex logic
   - [ ] Documentation updated
   ```

### Review Process

1. Maintainers will review your PR
2. Address feedback and requested changes
3. Once approved, PR will be merged
4. Your changes will be deployed

### After Merge

- Delete your feature branch
- Pull latest changes from main
- Celebrate! 🎉

## Project Structure

```
lunaflix/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── movie/             # Movie detail pages
│   ├── search/            # Search page
│   ├── watch/             # Video player page
│   ├── watchlist/         # Watchlist page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── cards/            # Card components
│   ├── layout/           # Layout components
│   └── player/           # Video player components
├── lib/                   # Shared utilities
│   ├── api/              # API clients
│   ├── analytics/        # Analytics helpers
│   ├── auth/             # Auth helpers
│   ├── cache/            # Caching layer
│   ├── fallback/         # Fallback engine
│   ├── services/         # Business logic
│   ├── streams/          # Stream providers
│   └── supabase/         # Supabase client
├── e2e/                   # Playwright tests
├── __tests__/             # Jest unit tests
├── public/                # Static assets
├── sql/                   # Database migrations
├── styles/                # Global styles
└── docs/                  # Additional documentation
```

### Key Files

- `package.json` - Dependencies and scripts
- `next.config.js` - Next.js configuration
- `tailwind.config.js` - Tailwind CSS config
- `tsconfig.json` - TypeScript config
- `jest.config.js` - Jest config
- `playwright.config.ts` - Playwright config
- `.env.local` - Local environment variables
- `SRS.md` - Software Requirements Specification

## Areas to Contribute

### Good First Issues

- Add loading skeletons
- Improve error messages
- Add keyboard shortcuts
- Improve accessibility
- Update documentation

### Feature Ideas

- Add more stream sources
- Implement user ratings
- Add movie recommendations
- Create mobile app with Flutter
- Add PWA offline support
- Implement watch history

### Bug Fixes

- Check GitHub Issues for reported bugs
- Test edge cases
- Improve error handling

## Getting Help

- **Questions**: Open a GitHub Discussion
- **Bugs**: Open a GitHub Issue
- **Security**: Email security@lunaflix.com
- **Chat**: Join our Discord (link in README)

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Playwright Documentation](https://playwright.dev/)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing to LunaFlix!** Your efforts help make free movie streaming accessible to everyone. 🎬✨
