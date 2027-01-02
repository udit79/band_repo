# Adiza setup

## Optional file-based editing
From the web folder, after building, start the server in PowerShell.

    $env:EVENTS_FILE=(Resolve-Path ./events.json).Path
    $env:LOCAL_EDITOR="1"
    $env:PORT="4186"
    npm start

Open http://127.0.0.1:4186/manage.html and leave the editor key blank. Local mode accepts only same-origin requests on 127.0.0.1. Keep this mode off on a public deployment or behind a reverse proxy. /events.html?demo=1#dates is a separate fictional preview.

## Hosting
Run one Node instance with HTTPS and persistent storage. Serve the built site through server.mjs. Set these in your hosting dashboard as private server environment variables. Restart Node after changing them. Never use VITE_ prefixes. Keep secrets out of files, screenshots and chat.

- EVENTS_ADMIN_KEY — generate a random 32-byte password in a password manager. Enter it in /manage.html to save. Leaving the server variable unset disables remote writes. Limit requests to /api/events at the proxy.
- EVENTS_FILE — optional absolute path on a writable persistent volume. Initialize with [] before starting. Setting this variable replaces the Google Sheet feed with the file editor. The editor updates this file directly. Keep backups and avoid overwriting it during deploys.
- QUOTE_DIR — private persistent directory outside the built site. Restrict access and set a retention period.
- DISCORD_WEBHOOK_URL — optional. In Discord create an incoming webhook under Server Settings → Integrations → Webhooks for a private bookings channel. Copy the full discord.com webhook URL into the secret. A new quote saves first, then the server attempts one notification with name, optional email, occasion, date, city and required phone number. Mentions are disabled. Inform customers of this use in your privacy notice before enabling it. Failed deliveries log the saved ID. Check the inbox for missed requests. No automatic retries.
- INSTAGRAM_ACCESS_TOKEN — optional. In Meta for Developers create an app with Instagram API with Instagram Login. Connect the band's public professional account (Creator or Business), grant instagram_business_basic and generate a long-lived Instagram user token. Renew before expiry. Ensure public embedding is enabled. Only authorize the band account if its latest Reels are suitable for automatic publication.

The server checks the latest 50 media items on demand, caches results for 15 minutes and prioritizes six Reels. Recent Reels replace manual cards in order. Images use Instagram thumbnails when available. A failed fetch keeps the last successful in-memory list until restart, then falls back to gallery.json. Verify /api/reels after connecting. An empty list can mean no token, no matching Reels or an API error. Check server logs. The gallery does not infer future shows from posts.
