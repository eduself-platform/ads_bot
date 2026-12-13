# AdsBot production setup

## Required Vercel environment variables

- DATABASE_URL: Neon pooled PostgreSQL connection string.
- DATABASE_URL_UNPOOLED: Neon direct PostgreSQL connection string.
- AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION, STORAGE_BUCKET: Neon Object Storage S3-compatible access.
- TELEGRAM_BOT_TOKEN: fresh BotFather token. Never commit it.
- TELEGRAM_WEBHOOK_SECRET: random secret used by Telegram webhook header.
- CRON_SECRET: random bearer token for scheduled worker.
- ADMIN_TELEGRAM_IDS: comma-separated numeric Telegram user IDs allowed to administer the platform.
- APP_URL: public application URL.

## Telegram webhook

After adding a fresh bot token and webhook secret to Vercel, run this from a terminal (use the CRON_SECRET value from Vercel):

`curl -X POST "$APP_URL/api/telegram/setup" -H "Authorization: Bearer $CRON_SECRET"`

The server registers the webhook using TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET. Then message the bot with `/start` and `/myid`. Add your numeric Telegram ID to `ADMIN_TELEGRAM_IDS` in Vercel and redeploy to enable the admin role.

## Marketplace flow

1. Telegram Web App sends signed initData to POST /api/auth/telegram; the server validates Telegram HMAC and creates an HttpOnly session.
2. Bot registration collects the user's own contact and location. Channel owners add the bot as administrator and register a public channel with /register_channel @username.
3. Advertiser creates a draft, uploads media directly to private Neon Object Storage with a short-lived presigned PUT URL, and submits it for moderation.
4. Admin approves, requests changes, or rejects the advertisement. Approval creates a payment request.
5. Advertiser submits receipt. Admin confirms or rejects it. Confirmed payments enqueue offer creation for approved channels in matching categories.
6. Publisher accepts or rejects an offer. Acceptance enqueues Telegram publication.
7. User actions enqueue outbox events and trigger immediate background processing. The Hobby-compatible Vercel Cron runs daily to retry failed work and remove posts whose scheduled removal time has passed. Exact timed removal requires a scheduler that supports a one-minute cadence (for example, a Vercel plan with that Cron frequency or an external scheduler).

## Important deployment notes

- The current `vercel.json` uses a daily cron to remain compatible with Vercel Hobby. Upgrade to a plan supporting one-minute cron jobs or connect an external scheduler if precise post-removal timing is required.
- Set the webhook after a fresh bot token is configured in Vercel, using the protected setup endpoint above.
- Set ADMIN_TELEGRAM_IDS before the first administrator login.
- Test publishing in a private test channel first; the bot must have posting permissions.
