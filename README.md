# Adiza Band

React and GSAP site with an interactive band gallery, upcoming shows and a quote form. A Node server provides the events, Instagram and quote endpoints.

## Run locally

Use Node 22.13+ or 24+ and npm. Copy `.env.example` to `.env` if you need custom settings.

```sh
npm ci
npm run build
npm start
```

Open [the homepage](http://127.0.0.1:4173/) or [show dates](http://127.0.0.1:4173/events.html#dates). Rebuild after editing the front end. Restart the server after editing server code or environment settings.

## Update the schedule

The default feed reads the band's public Google Sheet. Use the first tab with the headings `Title`, `Date`, `Time`, `Venue`, `City`, `Status`, `Ticket URL`, and `Details`. Use YYYY-MM-DD and 24-hour HH:mm. Only include public information. Cancelled rows and past dates are hidden. Dates use Asia/Kolkata by default. The server caches for a minute and the browser refreshes every minute.

Use HTTPS for ticket links. Leave the cell blank to omit the button. To switch sheets, set `EVENTS_SHEET_URL` to the Google Visualization JSON feed URL. The local editor works only in file mode. See [setup](SETUP.md).

## Gallery and audio

Edit `gallery.json` in display order and rebuild. Each entry needs a title and either a cover (ph1 through ph4) or a portrait (ph1-Photoroom, ph2, ph3 or ph4). Add an Instagram Reel URL in `instagram` to enable playback. The two optional background tracks are original AudioGen instrumentals.

## Deployment

Use a Node host with HTTPS and persistent private storage for quote requests. GitHub Pages alone cannot run the APIs. The build command is `npm ci && npm run build` and the start command is `npm start`. Configure the host and secrets on your deployment platform. Keep `.env` and `inbox/` private. See [setup](SETUP.md) for Discord and Instagram settings.
