# LunaFlix Deployment Guide

This guide will walk you through deploying LunaFlix to Vercel with all required services configured.

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Git
- GitHub account
- Vercel account (free tier works)

## Step 1: Obtain API Keys

### 1.1 TMDB API (Required)
1. Go to https://www.themoviedb.org/
2. Create an account
3. Navigate to Settings → API
4. Request an API key (choose "Developer" option)
5. Copy your API key

### 1.2 OMDb API (Optional - Fallback)
1. Go to http://www.omdbapi.com/apikey.aspx
2. Select "FREE" (1,000 requests/day)
3. Enter your email and activate
4. Copy your API key from the activation email

### 1.3 YouTube Data API (Optional)
1. Go to https://console.cloud.google.com/
2. Create a new project
3. Enable "YouTube Data API v3"
4. Go to Credentials → Create Credentials → API Key
5. Copy your API key

### 1.4 OpenSubtitles API (Optional)
1. Go to https://www.opensubtitles.com/
2. Create an account
3. Navigate to https://www.opensubtitles.com/consumers
4. Create a new application
5. Copy your API key

## Step 2: Set Up Supabase

### 2.1 Create Project
1. Go to https://supabase.com/
2. Click "New Project"
3. Fill in project details:
   - Name: lunaflix
   - Database Password: (generate a strong password)
   - Region: Choose closest to your users
4. Wait for project to be provisioned (~2 minutes)

### 2.2 Configure Authentication
1. In Supabase dashboard, go to Authentication → Providers
2. Enable Email provider (default)
3. Enable Google OAuth:
   - Go to https://console.cloud.google.com/apis/credentials
   - Create OAuth 2.0 Client ID
   - Copy Client ID and Secret to Supabase
4. Enable GitHub OAuth:
   - Go to GitHub → Settings → Developer settings → OAuth Apps
   - Create new OAuth app
   - Copy Client ID and Secret to Supabase

### 2.3 Run Migration
1. In Supabase dashboard, go to SQL Editor
2. Click "New Query"
3. Paste the contents of `sql/migrations/001_create_watchlist.sql`
4. Click "Run"

### 2.4 Get Credentials
1. Go to Project Settings → API
2. Copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Step 3: Set Up Upstash Redis

### 3.1 Create Database
1. Go to https://upstash.com/
2. Create an account (free tier: 10,000 commands/day)
3. Click "Create Database"
4. Choose:
   - Name: lunaflix-cache
   - Type: Regional
   - Region: Choose closest to your Vercel deployment
5. Click "Create"

### 3.2 Get Credentials
1. In database dashboard, go to "REST API"
2. Copy:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

## Step 4: Set Up PostHog (Optional)

1. Go to https://posthog.com/
2. Create account (free tier: 1M events/month)
3. Create new project
4. Copy:
   - Project API Key → `POSTHOG_KEY`
   - API Host (usually https://app.posthog.com) → `POSTHOG_HOST`

## Step 5: Configure Environment Variables

### 5.1 Local Development
1. Copy `.env.example` to `.env.local`:
   ```powershell
   Copy-Item .env.example .env.local
   ```

2. Edit `.env.local` and fill in your API keys:
   ```env
   # TMDB (Required)
   NEXT_PUBLIC_TMDB_KEY=your_actual_tmdb_key
   NEXT_PUBLIC_TMDB_BASEURL=https://api.themoviedb.org/3
   TMDB_API_KEY=your_actual_tmdb_key

   # OMDb (Optional)
   OMDB_API_KEY=your_actual_omdb_key
   NEXT_PUBLIC_OMDB_KEY=your_actual_omdb_key

   # YouTube (Optional)
   YOUTUBE_API_KEY=your_actual_youtube_key
   NEXT_PUBLIC_YOUTUBE_API_KEY=your_actual_youtube_key

   # OpenSubtitles (Optional)
   OPENSUBTITLES_API_KEY=your_actual_opensubtitles_key

   # Supabase (Required)
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

   # Upstash Redis (Required)
   UPSTASH_REST_URL=https://xxxxx.upstash.io
   UPSTASH_REST_TOKEN=your_upstash_token

   # PostHog (Optional)
   POSTHOG_KEY=your_posthog_key
   POSTHOG_HOST=https://app.posthog.com
   ```

## Step 6: Test Locally

1. Install dependencies:
   ```powershell
   npm install
   ```

2. Run development server:
   ```powershell
   npm run dev
   ```

3. Open http://localhost:3000 in browser

4. Test features:
   - [ ] Home page loads with trending movies
   - [ ] Search works
   - [ ] Movie detail page displays
   - [ ] Authentication works (sign up/login)
   - [ ] Watchlist can be added/removed
   - [ ] Video player attempts to load streams

## Step 7: Deploy to Vercel

### 7.1 Push to GitHub
1. Create new GitHub repository
2. Push code:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/lunaflix.git
   git push -u origin main
   ```

### 7.2 Deploy to Vercel
1. Go to https://vercel.com/
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure project:
   - Framework Preset: Next.js
   - Build Command: `npm run build`
   - Output Directory: (leave default)
5. Add environment variables:
   - Click "Environment Variables"
   - Add all variables from your `.env.local`
   - Make sure to add them for Production, Preview, and Development environments
6. Click "Deploy"

### 7.3 Configure Domains (Optional)
1. In Vercel project settings, go to "Domains"
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update Supabase OAuth callback URLs to your new domain

## Step 8: Post-Deployment

### 8.1 Update Supabase OAuth Callbacks
1. Go to Supabase → Authentication → URL Configuration
2. Update Site URL to your Vercel domain (e.g., https://lunaflix.vercel.app)
3. Add Redirect URLs:
   - `https://yourdomain.com/api/auth/callback`
   - `https://yourdomain.com/`

### 8.2 Monitor Performance
1. Check Vercel Analytics dashboard
2. Monitor Upstash command usage
3. Check PostHog events (if enabled)
4. Monitor API rate limits in logs

### 8.3 Set Up Error Tracking (Recommended)
1. Create Sentry account at https://sentry.io/
2. Create new project for Next.js
3. Follow Sentry installation guide
4. Add Sentry DSN to environment variables

## Troubleshooting

### Issue: "Failed to fetch metadata"
- **Cause**: TMDB API key is invalid or missing
- **Fix**: Verify `NEXT_PUBLIC_TMDB_KEY` in environment variables

### Issue: "Authentication error"
- **Cause**: Supabase credentials are incorrect
- **Fix**: Double-check Supabase URL and anon key

### Issue: "Rate limit exceeded"
- **Cause**: Too many API requests
- **Fix**: Upstash is tracking cooldowns. Wait 60 seconds and try again

### Issue: "No streams available"
- **Cause**: Internet Archive and YouTube might not have the content
- **Fix**: This is expected for some titles. The system shows a user-friendly error

### Issue: Video player not working
- **Cause**: HLS.js compatibility or CORS issues
- **Fix**: Check browser console for errors. Some streams may require different headers

## Performance Optimization

1. **Enable caching**: Redis is already configured for 1-hour TTL
2. **Optimize images**: Use Next.js Image component (already configured)
3. **Add CDN**: Vercel provides automatic CDN
4. **Monitor bundle size**: Run `npm run build` and check output

## Security Checklist

- [ ] Environment variables are set in Vercel (not committed to Git)
- [ ] `.env.local` is in `.gitignore`
- [ ] Supabase Row Level Security (RLS) is enabled
- [ ] OAuth providers are configured with proper callback URLs
- [ ] Security headers are configured (check `vercel.json`)
- [ ] Rate limiting is working via Upstash

## Cost Estimation (Free Tier)

- **Vercel**: Free (100GB bandwidth, unlimited requests)
- **Supabase**: Free (500MB database, 50,000 monthly active users)
- **Upstash**: Free (10,000 commands/day)
- **PostHog**: Free (1M events/month)
- **TMDB**: Free (1M requests/month)
- **OMDb**: Free (1,000 requests/day)

**Total monthly cost**: $0 (within free tier limits)

## Scaling Considerations

When you exceed free tiers:
- **Vercel Pro**: $20/month (unlimited bandwidth)
- **Supabase Pro**: $25/month (8GB database, 100,000 MAU)
- **Upstash**: $10/month (100K commands/day)

## Support

For issues or questions:
- Check SRS.md for detailed requirements
- Review API documentation in code comments
- Check Vercel deployment logs
- Review Supabase logs for auth issues

## Next Steps

After successful deployment:
1. Set up analytics monitoring
2. Configure custom domain
3. Enable PWA features (manifest.json is ready)
4. Add E2E tests with Playwright
5. Set up CI/CD for automated testing (GitHub Actions is configured)

---

**Congratulations!** 🎉 Your LunaFlix instance should now be live and accessible to the world!
