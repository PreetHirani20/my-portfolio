/**
 * Portfolio backend: free, runs on your own Google account.
 *
 *  POST  (contact form)  → saves a row in this Sheet, emails you, emails the sender a receipt,
 *                          puts a "Requested" hold on your calendar for meeting requests,
 *                          and optionally pings you on Telegram.
 *  GET ?action=busy      → returns your busy times so the site hides slots you can't take.
 *
 * Setup steps are in integrations/README.md.
 */
const CONFIG = {
  OWNER_EMAIL: 'hiranipreet20@gmail.com',
  OWNER_NAME: 'Preet Hirani',
  SHEET_NAME: 'Messages',
  TIMEZONE: 'Asia/Kolkata',
  CREATE_CALENDAR_HOLD: true,   // adds a "Requested" event to your calendar for meeting requests
  INVITE_REQUESTER: false,      // true = also sends them a Google Calendar invite straight away
  SEND_RECEIPT: true,           // "got it" email to the sender
  TELEGRAM_BOT_TOKEN: '',       // optional phone alert: token from @BotFather
  TELEGRAM_CHAT_ID: '',         // optional: your chat id
  BUSY_DAYS_AHEAD: 21,
  MAX_PER_EMAIL_PER_HOUR: 3
};

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.company_website) return json_({ ok: true });                     // bot trap
    const name = clean_(p.name, 80), email = clean_(p.email, 120), message = clean_(p.message, 4000);
    const reason = clean_(p.reason, 40), meeting = clean_(p.meeting, 120), page = clean_(p.page, 300);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json_({ ok: false, error: 'invalid' });

    const cache = CacheService.getScriptCache(), key = 'rl_' + email.toLowerCase();
    const n = Number(cache.get(key) || 0);
    if (n >= CONFIG.MAX_PER_EMAIL_PER_HOUR) return json_({ ok: false, error: 'rate' });
    cache.put(key, String(n + 1), 3600);

    const start = p.meeting_start ? new Date(p.meeting_start) : null;
    const minutes = Number(p.meeting_minutes || 20);
    const validStart = start && !isNaN(start) && start.getTime() > Date.now();

    sheet_().appendRow([new Date(), name, email, reason, meeting, validStart ? start : '', message, page]);

    const subject = (validStart ? 'Call request' : 'Portfolio message') + ' · ' + reason + ' · ' + name;
    MailApp.sendEmail({
      to: CONFIG.OWNER_EMAIL, replyTo: email, name: 'Portfolio', subject: subject,
      htmlBody: card_([
        ['From', esc_(name) + ' &lt;' + esc_(email) + '&gt;'], ['About', esc_(reason)],
        validStart ? ['Meeting', esc_(meeting)] : null, ['Message', esc_(message).replace(/\n/g, '<br>') || '<i>(none)</i>']
      ], 'Reply to this email to answer ' + esc_(name) + ' directly.')
    });

    if (validStart && CONFIG.CREATE_CALENDAR_HOLD) {
      const end = new Date(start.getTime() + minutes * 60000);
      const opts = { description: 'Requested via portfolio.\n\n' + reason + '\n' + email + '\n\n' + message };
      if (CONFIG.INVITE_REQUESTER) { opts.guests = email; opts.sendInvites = true; }
      CalendarApp.getDefaultCalendar().createEvent((CONFIG.INVITE_REQUESTER ? '' : 'Requested: ') + 'Call with ' + name, start, end, opts);
    }

    if (CONFIG.SEND_RECEIPT) {
      MailApp.sendEmail({
        to: email, replyTo: CONFIG.OWNER_EMAIL, name: CONFIG.OWNER_NAME,
        subject: validStart ? 'Your call request with ' + CONFIG.OWNER_NAME : 'Got your message',
        htmlBody: card_([
          validStart ? ['Requested time', esc_(meeting)] : null, ['Your message', esc_(message).replace(/\n/g, '<br>') || '<i>(none)</i>']
        ], 'Thanks, ' + esc_(name.split(' ')[0]) + '. ' + (validStart ? 'I’ll confirm the time by email shortly.' : 'I usually reply within a day.') + '<br>— ' + CONFIG.OWNER_NAME)
      });
    }

    if (CONFIG.TELEGRAM_BOT_TOKEN && CONFIG.TELEGRAM_CHAT_ID) {
      UrlFetchApp.fetch('https://api.telegram.org/bot' + CONFIG.TELEGRAM_BOT_TOKEN + '/sendMessage', {
        method: 'post', muteHttpExceptions: true,
        payload: { chat_id: CONFIG.TELEGRAM_CHAT_ID, text: '📬 ' + subject + '\n' + (validStart ? '🗓 ' + meeting + '\n' : '') + '\n' + message.slice(0, 500) }
      });
    }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'busy') {
    const now = new Date(), until = new Date(now.getTime() + CONFIG.BUSY_DAYS_AHEAD * 864e5);
    const busy = CalendarApp.getDefaultCalendar().getEvents(now, until)
      .filter(ev => !ev.isAllDayEvent() && ev.getMyStatus() !== CalendarApp.GuestStatus.NO)
      .map(ev => [ev.getStartTime().getTime(), ev.getEndTime().getTime()]);
    return json_({ ok: true, busy: busy });
  }
  return json_({ ok: true });
}

/* Run once from the editor to grant permissions and create the sheet header. */
function setup() {
  sheet_();
  CalendarApp.getDefaultCalendar().getName();
  MailApp.getRemainingDailyQuota();
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.SHEET_NAME);
    sh.appendRow(['Received', 'Name', 'Email', 'About', 'Meeting', 'Meeting start', 'Message', 'Page']);
    sh.setFrozenRows(1);
  }
  return sh;
}
function clean_(v, max) { return String(v || '').trim().slice(0, max); }
function esc_(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function card_(rows, footer) {
  const body = rows.filter(Boolean).map(([k, v]) =>
    '<tr><td style="padding:8px 16px 8px 0;color:#5D6962;font:12px monospace;text-transform:uppercase;vertical-align:top;white-space:nowrap">' + k +
    '</td><td style="padding:8px 0;color:#17201B;font:15px/1.5 sans-serif">' + v + '</td></tr>').join('');
  return '<div style="background:#ECEEE7;padding:24px"><div style="max-width:560px;margin:auto;background:#F6F7F2;border:1px solid #D1D7CE;border-radius:14px;padding:24px">' +
    '<table style="border-collapse:collapse;width:100%">' + body + '</table>' +
    '<p style="margin:20px 0 0;color:#3E4943;font:14px/1.5 sans-serif">' + footer + '</p></div></div>';
}
