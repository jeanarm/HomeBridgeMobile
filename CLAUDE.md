# Belongia (HomeBridge) - Project Guide

## Project Overview
Belongia is a social/community mobile app built with **React Native (Expo)** frontend and **Django REST** backend. It connects immigrants and locals through messaging, events, opportunities, and discovery features.

- **Frontend**: `/Users/armel/Documents/ArmelProject/HomeBridgeMobile` (this repo)
- **Backend**: `/Users/armel/Documents/ArmelProject/HomeBridge`

## Tech Stack

### Frontend
- React Native 0.81 + Expo SDK 54
- Expo Router (file-based routing)
- React Query v5 (data fetching/caching)
- Axios (HTTP client) + Zod (schema validation)
- NativeWind / Tailwind CSS (styling)
- Expo SecureStore (token storage)
- TypeScript

### Backend
- Django 5 + Django REST Framework
- SimpleJWT (authentication)
- PostgreSQL
- Pillow (image processing)
- drf-spectacular (API docs at /api/docs/)
- Optional: S3/Cloudflare R2 for media storage

## Project Structure

```
HomeBridgeMobile/
├── app/                    # Screens (Expo Router)
│   ├── (auth)/             # sign-in, sign-up, forgot, reset
│   ├── (tabs)/             # discovery, events, messages, opportunities, profile
│   ├── chat/[cid].tsx      # Conversation screen
│   ├── event/              # Event detail + create
│   ├── opportunity/        # Opportunity detail + create
│   ├── group/              # Group create + members
│   ├── profile/            # User profile + edit
│   ├── map/                # Map discovery view
│   └── settings.tsx        # App settings
├── src/
│   ├── api/                # client.ts, endpoints.ts, types.ts
│   ├── components/         # Button.tsx, Input.tsx
│   ├── features/           # messaging.ts, profiles.ts (React Query hooks)
│   ├── i18n/               # translations.ts, index.ts
│   └── utils/              # notifications.ts, useDebounce.ts
└── assets/                 # Icons, splash, images

HomeBridge/ (Backend)
├── config/                 # settings.py, urls.py, wsgi.py
├── accounts/               # Single app: models, views, serializers
│   ├── models.py           # User, Profile, Conversation, Message, Block, Report, PushToken
│   ├── views.py            # All API views
│   ├── serializers.py      # DRF serializers
│   └── *_urls.py           # auth, profile, events, messaging, opportunities, moderation
└── media/                  # User uploads (avatars)
```

## Key Commands

```bash
# Frontend
npx expo start --clear              # Start Metro bundler
npx expo run:ios --device            # Build + run on physical iPhone
npm install                          # Install dependencies

# Backend
cd /Users/armel/Documents/ArmelProject/HomeBridge
source .venv/bin/activate
python manage.py runserver 0.0.0.0:8000   # Start Django dev server
python manage.py migrate                   # Run migrations
python seed_users.py                       # Seed test users (password: belong2025)
python seed_full.py                        # Seed 200+ users (password: Test1234!)
```

## Test Credentials
- **armel / belong2025** (primary test account)
- sakura, kwame, fatima, carlos, anya (all: belong2025)

## Design Tokens
- Primary: #0FA3B1 (teal)
- Accent: #FF6B3D (orange)
- Background: #FFF7EE (warm beige)
- Text: #0E1B2A (dark), #9CA3AF (gray)
- Success: #16A34A, Danger: #DC2626

## Conventions
- Styling: NativeWind + StyleSheet.create (mixed; prefer StyleSheet for complex layouts)
- State: React Query for server state, useState for local UI state
- API: All endpoints in `src/api/endpoints.ts`, Zod validation on responses
- i18n: `useT()` hook returns `t()` function + current `lang`
- Navigation: Expo Router `router.push()` / `router.back()`

---

# PRODUCTION ROADMAP - Task List

## Phase 1: Critical Fixes (Must-do before any release)

### 1.1 Security: Remove secrets from git
- [x] Add `.env` to `.gitignore` in both frontend and backend repos
- [x] Create `.env.example` files with placeholder values
- [x] Rotate SECRET_KEY (done 2026-09; EMAIL_HOST_PASSWORD still needs rotation in Google account)
- [x] Ensure no credentials are committed going forward

### 1.2 Security: Fix CORS and production settings
- [x] Backend `settings.py`: Set `CORS_ALLOWED_ORIGINS` instead of `CORS_ALLOW_ALL_ORIGINS=True` (already env-configurable)
- [x] Backend `settings.py`: Configure `ALLOWED_HOSTS` properly per environment (already env-configurable)
- [x] Backend `settings.py`: Add `SECURE_SSL_REDIRECT = not DEBUG` (already present)
- [x] Backend `settings.py`: Add `SECURE_HSTS_SECONDS`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE` (already present)

### 1.3 Security: Token refresh race condition
- [x] `src/api/client.ts`: Add mutex/lock to prevent parallel refresh attempts
- [x] Add timeout on refresh promise (e.g., 10s)
- [x] Handle case where refresh token is expired (redirect to login)
- [x] Validate refresh response contains `access` field before storing

### 1.4 Security: File upload validation
- [x] Backend: Add MIME type validation on avatar uploads (only allow image/jpeg, image/png, image/webp)
- [x] Backend: Add file size limit (max 5MB)
- [x] Backend: Validate image dimensions (max 4096px avatars / 8192px message images)

### 1.5 Legal: Privacy Policy & Terms of Service
- [x] Create privacy policy page/document (in-app screen `app/legal/privacy.tsx`, EN+FR content in `src/legal/documents.ts`)
- [x] Create terms of service page/document (in-app screen `app/legal/terms.tsx`)
- [x] Add links to both in sign-up screen and settings screen (now route in-app instead of belongia.app URLs)
- [x] Add consent checkbox on sign-up form

### 1.6 Legal: Account deletion (GDPR + Apple requirement)
- [x] Backend: Create `DELETE /api/auth/delete-account/` endpoint
- [x] Backend: Cascade delete user data (messages anonymized, profile deleted)
- [x] Frontend `settings.tsx`: Wire up delete account button to API
- [x] Add confirmation dialog with password re-entry

### 1.7 Legal: Data export (GDPR)
- [x] Backend: Create `GET /api/auth/export-data/` endpoint
- [x] Return JSON with all user data (profile, messages, events, etc.)
- [x] Frontend: Add "Export My Data" button in settings

### 1.8 App Store: Fix bundle ID and metadata
- [x] Change `bundleIdentifier` (already com.belongia.app in app.json)
- [ ] Update `app.json` with final app name, version strategy
- [ ] Finalize app icon and splash screen assets
- [ ] Add App Store screenshots preparation

### 1.9 i18n: Complete French translations
- [x] Complete ALL missing French translations in `src/i18n/translations.ts`
- [x] Add translations for: events, opportunities, chat, settings, profile, tabs, map, groups
- [x] Add fallback to English when key is missing in current locale (already in i18n/index.ts)
- [x] Replace all hardcoded strings in `group/create.tsx`, `group/members.tsx`, `map/index.tsx` (+ event delete, ErrorState)

### 1.10 Error handling: Global error boundary + crash reporting
- [x] Create `ErrorBoundary` component wrapping the app
- [ ] Integrate Sentry (or expo-sentry) for crash reporting
- [ ] Replace all silent `catch {}` blocks with proper error logging
- [ ] Remove `console.log` calls from production builds (use `__DEV__` guards)

---

## Phase 2: Core Experience Improvements

### 2.1 Real-time messaging (WebSocket)
- [ ] Backend: Add `django-channels` + Redis
- [ ] Backend: Create WebSocket consumer for `/ws/chat/{conversation_id}/`
- [ ] Backend: Broadcast new messages via WebSocket
- [ ] Frontend: Connect to WebSocket in chat screen
- [ ] Frontend: Real-time message updates without polling
- [ ] Add reconnection logic with exponential backoff

### 2.2 Typing indicators
- [ ] Backend: WebSocket event for typing start/stop
- [ ] Frontend: Send typing event on input change (debounced 1s)
- [ ] Frontend: Show "User is typing..." in chat UI

### 2.3 Online presence
- [ ] Backend: Track user presence via WebSocket connection state
- [ ] Backend: Expose `is_online` field on profile
- [ ] Frontend: Show green dot on online users in discovery/messages

### 2.4 Read receipts UI
- [ ] Frontend: Show double-tick / "seen" indicator on sent messages
- [ ] Use existing `is_read` field from backend
- [ ] Mark messages as read when conversation is opened (already done via `markRead`)

### 2.5 Image sharing in messages
- [x] Backend: Add `image` field to Message model (nullable)
- [x] Backend: Handle multipart message uploads
- [x] Frontend: Add image picker button in chat input
- [x] Frontend: Display image messages with thumbnail + full-screen view
- [ ] Add image compression before upload

### 2.6 Push notification deep linking
- [x] Frontend: Handle notification tap -> navigate to correct conversation
- [x] Frontend: Add notification listeners in app root layout
- [x] Backend: Include `conversation_id` in push notification data payload (already present)
- [x] Android: Configure notification channels (messages, events, system)

### 2.7 Pagination on all list endpoints
- [x] Frontend: Implement infinite scroll on discovery screen
- [x] Frontend: Implement infinite scroll on events, opportunities lists
- [x] Frontend: Paginate chat messages (load older on scroll up)
- [x] Use React Query's `useInfiniteQuery` for all paginated lists

### 2.8 API client improvements
- [x] Add retry with exponential backoff for network errors (GETs, 2 retries)
- [x] Add handling for 429 (rate limit) — show "slow down" message
- [x] Add handling for 500+ (err.isServerError marker + errors.serverError i18n key)
- [ ] Add request cancellation for abandoned screens

---

## Phase 3: UI/UX Polish

### 3.1 Accessibility (a11y)
- [x] Add `accessibilityLabel` to ALL Pressable/TouchableOpacity elements (6 key screens done)
- [x] Add `accessibilityRole` (button, link, image, header, etc.)
- [x] Add `accessibilityHint` for non-obvious interactions
- [ ] Verify color contrast meets WCAG AA (especially placeholder text)
- [ ] Support dynamic font scaling (replace fixed fontSize with scaled values)
- [ ] Test with VoiceOver on iOS

### 3.2 Skeleton loaders
- [x] Create reusable `Skeleton` component (animated placeholder)
- [x] Replace `ActivityIndicator` with skeletons on: discovery, events, opportunities, messages, chat
- [x] Add shimmer animation

### 3.3 Screen transitions and animations
- [x] Configure Expo Router screen transitions (slide, fade)
- [x] Add press animations to cards (scale + opacity) — AnimatedPressable component
- [x] Add list item entry animations (stagger fade-in) — FadeInView component
- [ ] Add FAB bounce animation on opportunities screen
- [ ] Add haptic feedback on key interactions (message send, block, report)

### 3.4 Empty and error states
- [x] Design consistent empty state component (icon + message + action button)
- [x] Add "Retry" button on all error states — ErrorState component
- [ ] Add pull-to-refresh with success feedback (brief toast)
- [ ] Add optimistic updates for join/leave event, block/unblock

### 3.5 Form improvements
- [x] Add password confirmation field on sign-up
- [ ] Add password strength indicator
- [ ] Add character counters on bio, descriptions
- [ ] Add `maxLength` to all text inputs
- [ ] Dismiss keyboard before showing date/time pickers
- [ ] Auto-focus first field on form screens

### 3.6 Design system extraction
- [x] Create `src/theme/colors.ts` with all color constants
- [x] Create `src/theme/spacing.ts` with spacing scale
- [ ] Create `src/theme/typography.ts` with font size/weight presets
- [ ] Replace all hardcoded color/size values with theme constants

---

## Phase 4: Advanced Features

### 4.1 Voice/Video calling (Agora SDK)
- [ ] Install `react-native-agora` and configure iOS/Android permissions
- [ ] Backend: Create call signaling endpoints (initiate, accept, reject, end)
- [ ] Backend: Generate Agora tokens server-side
- [ ] Frontend: Build call UI (incoming call, active call, controls)
- [ ] Frontend: Integrate CallKit (iOS) for native call experience
- [ ] Add call history to conversation

### 4.2 Voice notes
- [ ] Install `expo-av` for audio recording
- [ ] Backend: Add `audio` field to Message model
- [ ] Frontend: Add record button in chat (hold to record)
- [ ] Frontend: Audio player component for voice messages
- [ ] Add waveform visualization

### 4.3 Content moderation
- [ ] Backend: Create admin moderation endpoints (list reports, take action)
- [ ] Backend: Add `is_suspended` field to User model
- [ ] Backend: Auto-flag messages with profanity (basic word filter)
- [x] Backend: Rate limit message sending (60/min scoped throttle, POST only)
- [ ] Frontend: Show "account suspended" state

### 4.4 Notification center
- [ ] Backend: Create Notification model (type, message, read, created_at)
- [ ] Backend: Create `/api/notifications/` endpoints (list, mark read)
- [ ] Frontend: Add notification bell icon with unread badge
- [ ] Frontend: Notification list screen
- [ ] Types: new message, event reminder, new follower, report update

### 4.5 Search
- [ ] Backend: Full-text search across profiles, events, opportunities
- [ ] Frontend: Global search bar component
- [ ] Frontend: Search results screen with tabs (people, events, opportunities)
- [ ] Add search history / recent searches

### 4.6 Analytics integration
- [ ] Integrate Firebase Analytics or Mixpanel
- [ ] Track: screen views, sign-ups, messages sent, events created
- [ ] Track: feature usage, retention, session duration
- [ ] Backend: Basic admin dashboard with user/message counts

---

## Phase 5: DevOps & Testing

### 5.1 Testing
- [ ] Frontend: Set up Jest + React Testing Library
- [ ] Frontend: Test auth flow (login, register, token refresh)
- [ ] Frontend: Test API client (interceptors, error handling)
- [ ] Backend: Set up pytest + factory_boy
- [ ] Backend: Test auth endpoints, profile CRUD, messaging
- [ ] Backend: Test permission checks (can't message blocked user, etc.)

### 5.2 CI/CD pipeline
- [ ] Create `.github/workflows/test.yml` (run tests on PR)
- [ ] Create `.github/workflows/lint.yml` (ESLint + type check)
- [x] Backend: Create Dockerfile (gunicorn + whitenoise + healthcheck)
- [x] Backend: Create docker-compose.yml (Django + PostgreSQL + Redis)
- [x] Frontend: Configure EAS Build (eas.json created; run `eas init` to set projectId)
- [ ] Frontend: Configure EAS Submit for App Store / Play Store

### 5.3 Production infrastructure
- [ ] Backend: Set up PostgreSQL RDS (or equivalent)
- [ ] Backend: Set up Redis for caching + WebSocket
- [ ] Backend: Configure Gunicorn + Nginx
- [ ] Backend: Set up S3/R2 for media storage + CDN
- [ ] Backend: Configure proper logging (CloudWatch, Papertrail, etc.)
- [ ] Backend: Set up database backups (daily)
- [ ] Backend: Add health check endpoint (`/api/health/`)

---

## Implementation Order

When implementing, follow this order within each phase. Each task should be a separate commit. Test on the physical iPhone after each major change.

**Current Status**: Phase 1-3 largely complete. Phase 4-5 pending.
**Next Tasks**: 1.8 (Bundle ID), 2.1 (WebSocket), 4.1 (Calling)
