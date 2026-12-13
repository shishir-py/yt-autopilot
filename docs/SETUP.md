# One-time setup (about 20 minutes)

## 1. YouTube upload access
1. Go to https://console.cloud.google.com/ and create a project (e.g. "yt-autopilot").
2. APIs & Services → Library → enable **YouTube Data API v3**.
3. OAuth consent screen → External → fill app name and your email → add yourself as a test user → save.
   Then click **Publish app** (status "In production"). Unverified is fine for your own use; without this the sign-in expires every 7 days.
4. Credentials → Create credentials → OAuth client ID → type **Web application** →
   authorized redirect URI `https://developers.google.com/oauthplayground` → copy the client ID and secret.
5. Open https://developers.google.com/oauthplayground → gear icon → tick "Use your own OAuth credentials" → paste ID and secret.
6. In "Input your own scopes" paste:
   `https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/youtube.upload` → Authorize APIs →
   sign in and **pick the channel's account** (the Brand Account if you made one) → allow (click "Advanced → continue" on the unverified warning).
7. Click "Exchange authorization code for tokens" and copy the **refresh token**.

## 2. Free stock footage key
Sign up at https://www.pexels.com/api/ and copy the API key. (Optional second source: https://pixabay.com/api/docs/.)

## 3. Put the keys in the Claude cloud environment
Project settings → Cloud environment → gear beside "Default" → environment variables:
```
YT_CLIENT_ID=...
YT_CLIENT_SECRET=...
YT_REFRESH_TOKEN=...
PEXELS_API_KEY=...
PIXABAY_API_KEY=...   (optional)
```
Never paste these into chat.

## 4. Channel
Verify the channel by phone (https://www.youtube.com/verify) so custom thumbnails work.
