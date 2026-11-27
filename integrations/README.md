# Portfolio integrations (all free)

| Feature | How it works | Your one-time step |
|---|---|---|
| Contact form → your inbox | Google Apps Script web app on your Google account | ~5 min, below |
| Sender receipt email | Same script | none |
| Messages log | A Google Sheet (one row per message) | none |
| Meeting requests → calendar | Script adds a "Requested: Call with …" event | none |
| Live busy slots | Site asks the script for busy times and hides those slots | none |
| Phone alert (optional) | Telegram bot | ~2 min, below |
| New Medium posts | GitHub Action refreshes `js/feed.js` daily | Enable Actions once the branch is merged |

Limits: a personal Gmail can send about 100 emails a day from Apps Script (each message uses 2: one to you, one receipt).

## 1 · Contact form, email, calendar (Google Apps Script)

1. Create a new Google Sheet (name it "Portfolio messages").
2. **Extensions → Apps Script**. Delete the sample code and paste all of `integrations/contact-backend.gs`.
3. Check `OWNER_EMAIL` at the top. Save.
4. In the function dropdown pick **setup** → **Run** → approve the permissions (Sheets, Gmail send, Calendar). Google shows "unverified app" because it's your own script: Advanced → Go to project.
5. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and copy the **Web app URL** (ends in `/exec`).
6. Paste it into `js/data.js`:
   ```js
   contact: { web3formsKey: '', appsScriptUrl: 'https://script.google.com/macros/s/…/exec' }
   ```
7. Send yourself a test from the site. You should get an email, a receipt, a Sheet row and (for a meeting) a calendar hold.

When you edit the script later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

Options at the top of the script:
- `INVITE_REQUESTER: true` sends the visitor a real Google Calendar invite immediately instead of a hold you confirm by hand.
- `SEND_RECEIPT`, `CREATE_CALENDAR_HOLD` switch those parts off.

## 2 · Phone alert (optional, Telegram)

1. In Telegram, message **@BotFather** → `/newbot` → copy the token.
2. Send any message to your new bot, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `chat.id`.
3. Put both into `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in the script and redeploy a new version.

## 3 · Alternative: Web3Forms (no Google)

If you'd rather not use Apps Script: get a free access key at web3forms.com with your email and set `web3formsKey` in `js/data.js`. You get emails only (no Sheet, calendar or busy slots).

## 4 · Full calendar page (optional, Cal.com)

Create a free Cal.com event type and set `booking.calUrl` in `js/data.js`. A "booking page" link appears under the slots.

## 5 · Medium auto-update

`.github/workflows/medium-feed.yml` runs on the 1st and 15th of each month at 08:00 IST (or by hand from the Actions tab) and commits `js/feed.js` when a new article appears. Curated summaries in `js/data.js` stay; new posts get the article's real opening paragraph.

## 6 · LinkedIn posts

LinkedIn has no free public feed. Add posts to `window.POSTS` in `js/data.js` (link, title, one-line summary, tags).

## Link preview image

`assets/og-image.png` is rendered from `scripts/og.html` with headless Chrome:

```
python -m http.server 5190
chrome --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --window-size=1200,630 --virtual-time-budget=1700 --screenshot=assets/og-image.png http://127.0.0.1:5190/scripts/og.html
```
