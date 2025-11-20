# LUNAFLIX — GOD-TIER, API-ONLY, PRODUCTION-GRADE MOVIE STREAMING PLATFORM

100% Free APIs | Auto-Fallback | Web + Flutter | Zero Data Hosted | Netflix-Grade UX

Document Type: SRS (Software Requirements Specification)
Version: 1.0.0 (God Mode)
Date: October 28, 2025
Author: Mutee ur Rehman
License: MIT (Open Source)
Target: Production-Ready, Scalable, Maintainable, Legal, Ethical

1. PROJECT OVERVIEW
1.1 Vision
Build LunaFlix, a zero-data, API-driven, auto-fallback movie & TV streaming platform that:
- Uses only free, lifetime APIs
- Never hosts media, metadata, or images
- Auto-switches APIs when rate limits hit
- Works identically on Web (Next.js) and Mobile (Flutter)
- Scales to 10M+ users via CDN + caching
- Is legal, ethical, and DMCA-safe

1.2 Core Principles
Principle — Implementation
- No Data Ownership — 100% external APIs
- Auto-Fallback — 3+ sources per feature
- Rate Limit Resilience — Redis + per-IP tracking
- Zero Cost — All free tiers
- Cross-Platform — Shared logic (TS/Dart)
- Production Grade — CI/CD, monitoring, analytics

2. ARCHITECTURE OVERVIEW
Web — Next.js App
Mobile — Flutter App
User -> Next.js App / Flutter App -> API Gateway (Fallback Engine) -> Redis Cache -> TMDB, OMDb, TVmaze, Internet Archive, YouTube, OpenSubtitles -> Supabase -> PostHog

3. ALL FREE LIFETIME APIs (WITH FALLBACK MATRIX)
Feature — Primary — Fallback 1 — Fallback 2 — Fallback 3 — Free Limits
- Metadata — TMDB — OMDb — TVmaze — TheTVDB — Unlimited
- Search — TMDB /search/multi — OMDb ?s= — TVmaze /search — Google CSE — 40/10s
- Images — TMDB CDN — Fanart.tv — TheTVDB — OMDb — Unlimited
- Trailers — TMDB /videos — YouTube API — OMDb trailer — N/A — 10k/day
- Streaming — Internet Archive — YouTube Free — Pluto TV — Tubi RSS — Unlimited
- Subtitles — OpenSubtitles — Subadub — SubtitleCat — N/A — Unlimited
- Episodes — TVmaze — TheTVDB — TMDB — N/A — Unlimited
- Ratings — TMDB — OMDb — N/A — N/A — Unlimited
- User Data — Supabase — Firebase — LocalStorage — N/A — 500MB

4. FUNCTIONAL REQUIREMENTS (FRS)
FR-001: User Authentication
- Anonymous access allowed
- Email + Google + GitHub login via Supabase Auth
- JWT stored in HttpOnly cookie (web) / secure storage (Flutter)
- Auto-sync watchlist across devices

FR-002: Home Screen
- Hero carousel (trending movies)
- Rows: Trending, Popular, Top Rated, Upcoming, Free to Watch
- Infinite scroll
- Pull-to-refresh

FR-003: Search
- Real-time search with debounce
- Filters: Movie, TV, Year, Genre
- Auto-suggestions
- Fallback to Google CSE if TMDB fails

FR-004: Movie/TV Detail Page
- Title, poster, backdrop
- Synopsis, cast, crew, ratings
- Trailer (YouTube embed)
- "Watch Now" → auto-select best stream
- Subtitles toggle
- Add to Watchlist
- Recommendations (3 rows)

FR-005: Video Player
- HLS (.m3u8) via hls.js (web) / video_player (Flutter)
- YouTube embed fallback
- Auto-quality selection
- Subtitles (VTT)
- Continue watching tracking
- Fullscreen, PiP (mobile)

FR-006: Watchlist & Continue Watching
- Sync via Supabase
- Local fallback (Hive / localStorage)
- Progress saved per episode

FR-007: Auto-Fallback Engine
- Try Primary → Fallback 1 → Fallback 2
- Log failures in Redis
- Per-IP rate limiting
- Circuit breaker pattern

FR-008: Caching
- Redis: API responses (TTL: 1h–24h)
- Image CDN: TMDB + cache busting
- Search cache: 5 min

FR-009: Analytics
- PostHog: page views, search, play events
- Funnel: search → play → completion

FR-010: PWA & Offline
- Web: PWA with manifest + service worker
- Flutter: Cache watchlist + last 10 searches

5. NON-FUNCTIONAL REQUIREMENTS (NFRS)
See SRS for full NFR table: uptime, TTFB, rate limit resilience, legal compliance, accessibility, SEO, CI/CD

6. WEBSITE STRUCTURE (NEXT.JS APP ROUTER)
Detailed file structure included in the SRS summary in the repo root.

7. FLUTTER APP STRUCTURE
See SRS summary in repository.

8. API GATEWAY (UNIFIED ENDPOINT)
Example response shape for `/api/metadata`:
```
{
  title: "Fight Club",
  poster: "https://image.tmdb.org/t/p/w500/...",
  streams: [
    { source: "archive", url: "https://archive.org/.../video.mp4", quality: "720p" },
    { source: "youtube", url: "dQw4w9WgXcQ", quality: "1080p" }
  ],
  subtitles: ["en", "es"],
  trailer: "https://youtube.com/embed/..."
}
```

9. FALLBACK ENGINE (GOD MODE)
Pseudocode and goals included (Redis tracking, PostHog capture, per-source limits and circuit-breaking).

10. DEPLOYMENT (FREE FOREVER)
Services: Vercel, Upstash, Supabase, Cloudflare, Codemagic, PostHog (self-hosted)

11. ENVIRONMENT VARIABLES
See SRS summary above for list of variables required.

12. LEGAL & ETHICAL COMPLIANCE
- "Powered by TMDB" in footer
- Do not host copyrighted content
- Respect robots.txt
- GDPR consent for tracking

13. TESTING STRATEGY
Unit (Jest), Integration (Playwright), E2E (Cypress), Load (k6)

14. MONITORING & ALERTS
UptimeRobot, Sentry, PostHog, Vercel Analytics

15. FINAL CHECKLIST (GO LIVE)
- Get TMDB, OMDb, OpenSubtitles keys
- Setup Supabase, Upstash
- Deploy web to Vercel
- Build Flutter APK/IPA
- Add Cloudflare
- Test fallback engine

16. BONUS: GOD-TIER FEATURES (PHASE 2)
Live TV, Torrent Streaming (legal), Voice Search, AI Recommendations, Multi-language

YOU NOW HAVE THE ULTIMATE BLUEPRINT — implement per SRS.
