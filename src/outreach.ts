// Outreach: the two emails we send by hand to trial users, built per person.
// Plain facts only (no card was taken, free plan limits, credits never expire). Sent from the admin page.

export type OutreachTemplate = 'welcome' | 'checkin' | 'ending'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const OUTREACH_TEMPLATES: OutreachTemplate[] = ['welcome', 'checkin', 'ending']

function firstName(name?: string | null): string {
  const n = (name || '').trim().split(/\s+/)[0] || ''
  // Only use something that looks like a real first name, never an email-like or odd value.
  return /^[\p{L}][\p{L}'.-]{0,30}$/u.test(n) ? n : ''
}

const LINK = 'color:#6d28d9;text-decoration:none;'
const btn = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 26px;border-radius:8px;">${esc(label)}</a>`

function shell(title: string, inner: string): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f3f1fa;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f1fa;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#1f1b33;">
<tr><td style="background:#2a1a5e;padding:20px 28px;"><span style="font-size:18px;font-weight:bold;color:#ffffff;">The God's Tool</span></td></tr>
${inner}
<tr><td style="padding:18px 28px 28px 28px;font-size:15px;line-height:1.6;"><p style="margin:0;">Kind regards,<br><strong>The God's Tool Team</strong><br><a href="https://thegodstool.com" style="${LINK}">thegodstool.com</a></p></td></tr>
<tr><td style="background:#faf9fe;border-top:1px solid #ece8f8;padding:14px 28px;font-size:12px;color:#7a7494;line-height:1.5;">You are receiving this because you created a trial account at thegodstool.com. Reply to this email if you would rather not hear from us.</td></tr>
</table></td></tr></table></body></html>`
}

const P = 'padding:28px 28px 8px 28px;font-size:16px;line-height:1.6;'
const BOX_OPEN =
  '<tr><td style="padding:0 28px 8px 28px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f3ff;border:1px solid #ddd3fb;border-radius:10px;"><tr><td style="padding:18px 20px;font-size:15px;line-height:1.6;">'
const BOX_CLOSE = '</td></tr></table></td></tr>'

export function buildOutreach(
  template: OutreachTemplate,
  opts: { name?: string | null; daysLeft?: number | null; trialEnds?: string },
): { subject: string; html: string; text: string } {
  const fn = firstName(opts.name)
  const hello = fn ? `Hello ${esc(fn)},` : 'Hello,'
  const helloText = fn ? `Hello ${fn},` : 'Hello,'

  if (template === 'welcome') {
    const until = opts.trialEnds ? opts.trialEnds : ''
    const inner = `
<tr><td style="${P}">
<p style="margin:0 0 16px 0;">${hello}</p>
<p style="margin:0 0 16px 0;">Welcome to The God's Tool. Your trial is active${until ? ` until <strong>${esc(until)}</strong>` : ''}, with every feature unlocked. No card was needed and none will be asked for.</p>
<p style="margin:0 0 8px 0;font-weight:bold;">The quickest way to see if it works for you is one real file:</p>
</td></tr>
${BOX_OPEN}<ol style="margin:0;padding-left:20px;"><li style="margin-bottom:8px;"><strong>Add a file.</strong> A CSV, a Google Sheet, or a database you already use. A bank statement PDF works too.</li><li style="margin-bottom:8px;"><strong>Read the problem report.</strong> It lists blanks, duplicates, odd values and mixed formats before anything changes.</li><li><strong>Fix it in plain English.</strong> Type what you want, such as "make every date YYYY-MM-DD", check the result, then save it as a pipeline to run again on next week's file.</li></ol>${BOX_CLOSE}
<tr><td align="center" style="padding:22px 28px 6px 28px;">${btn('https://app.thegodstool.com', 'Clean your first file')}</td></tr>
<tr><td style="padding:18px 28px 6px 28px;font-size:15px;line-height:1.6;color:#4a4560;">
<p style="margin:0 0 12px 0;">About your data: in the default Private Mode, the AI sees your instruction, the column names and a structural summary, never your actual rows.</p>
<p style="margin:0;">Stuck, or not sure it fits your file? Reply to this email and tell us what you are cleaning. A person reads it.</p></td></tr>`
    const text = `${helloText}

Welcome to The God's Tool. Your trial is active${until ? ` until ${until}` : ''}, with every feature unlocked. No card was needed and none will be asked for.

The quickest way to see if it works for you is one real file:
1. Add a file: a CSV, a Google Sheet, a database, or a bank statement PDF.
2. Read the problem report. It lists blanks, duplicates, odd values and mixed formats before anything changes.
3. Fix it in plain English. Type what you want, such as "make every date YYYY-MM-DD", check the result, then save it as a pipeline to run again on next week's file.

Start here: https://app.thegodstool.com

About your data: in the default Private Mode, the AI sees your instruction, the column names and a structural summary, never your actual rows.

Stuck, or not sure it fits your file? Reply to this email and tell us what you are cleaning.

Kind regards,
The God's Tool Team
thegodstool.com`
    return { subject: "Welcome to The God's Tool: clean your first file", html: shell('Welcome', inner), text }
  }

  if (template === 'checkin') {
    const inner = `
<tr><td style="${P}">
<p style="margin:0 0 16px 0;">${hello}</p>
<p style="margin:0 0 16px 0;">Thank you for trying The God's Tool. We noticed you have been using your trial, and we would like to make sure it is working for you.</p>
<p style="margin:0 0 8px 0;font-weight:bold;">Could you tell us two things?</p>
<ul style="margin:0 0 16px 0;padding-left:20px;"><li style="margin-bottom:6px;">What data you are working with (a CSV file, a Google Sheet or a database)</li><li>What you want to fix in it</li></ul>
<p style="margin:0 0 20px 0;">If something did not work as expected, just reply to this email and our team will look into it.</p>
</td></tr>
${BOX_OPEN}<p style="margin:0 0 10px 0;font-weight:bold;color:#3b1d8f;">How we keep results accurate</p>
<ul style="margin:0;padding-left:18px;"><li style="margin-bottom:6px;">You see a problem report before anything changes, and you approve each fix.</li><li style="margin-bottom:6px;">Bank statement PDFs are checked row by row against the statement's own balances. A row that does not add up is flagged, not guessed.</li><li>We publish our test results, including the problems we found and fixed and what the tool still gets wrong.</li></ul>${BOX_CLOSE}
<tr><td align="center" style="padding:22px 28px 6px 28px;">${btn('https://thegodstool.com/accuracy', 'See our test results')}</td></tr>
<tr><td style="padding:18px 28px 6px 28px;font-size:15px;line-height:1.6;color:#4a4560;"><p style="margin:0;">Your trial is active, with every feature unlocked and no card required.</p></td></tr>`
    const text = `${helloText}

Thank you for trying The God's Tool. We noticed you have been using your trial, and we would like to make sure it is working for you.

Could you tell us what data you are working with (a CSV file, a Google Sheet or a database) and what you want to fix in it? If something did not work as expected, reply to this email and our team will look into it.

How we keep results accurate:
- You see a problem report before anything changes, and you approve each fix.
- Bank statement PDFs are checked row by row against the statement's own balances. A row that does not add up is flagged, not guessed.
- We publish our test results, including the problems we found and fixed and what the tool still gets wrong: https://thegodstool.com/accuracy

Your trial is active, with every feature unlocked and no card required.

Kind regards,
The God's Tool Team
thegodstool.com`
    return { subject: "Your The God's Tool trial: can we help?", html: shell('Your trial', inner), text }
  }

  const d = opts.daysLeft
  const when = d != null && d <= 0 ? 'ends today' : d === 1 ? 'ends tomorrow' : d != null ? `ends in ${d} days` : 'ends soon'
  const date = opts.trialEnds ? ` (${opts.trialEnds})` : ''
  const inner = `
<tr><td style="${P}">
<p style="margin:0 0 16px 0;">${hello}</p>
<p style="margin:0 0 16px 0;">Your 14-day trial of The God's Tool ${when}${esc(date)}. Here is what happens, so nothing is a surprise.</p>
<p style="margin:0 0 16px 0;"><strong>You will not be charged.</strong> No card was added and none is needed. If you do nothing, your account moves to the free plan and your work is kept.</p>
</td></tr>
${BOX_OPEN}<p style="margin:0 0 6px 0;"><strong style="color:#3b1d8f;">You keep</strong></p>
<p style="margin:0 0 12px 0;">Your sources and pipelines, CSV files and Google Sheets, up to 5,000 rows a run, and the free try-and-clean tools.</p>
<p style="margin:0 0 6px 0;"><strong style="color:#3b1d8f;">What changes until you pick a plan</strong></p>
<p style="margin:0;">Databases, schedules and email alerts, PDF to data, the daily AI actions, and the facts worked out from each cleaned file.</p>${BOX_CLOSE}
<tr><td style="padding:18px 28px 6px 28px;font-size:15px;line-height:1.6;color:#4a4560;">
<p style="margin:0 0 8px 0;font-weight:bold;">If you want to carry on, pick what matches how you work:</p>
<p style="margin:0 0 10px 0;"><strong>Now and then.</strong> Credits, no subscription. A $2 top-up is over 60 AI actions (about $0.03 each, or Rs 2 per credit in India), and credits never expire. Credits pay for AI actions only, so they do not bring back databases, schedules or PDF to data.</p>
<p style="margin:0 0 10px 0;"><strong>Every week or month.</strong> A plan from $19 a month brings everything back: every source, schedules, alerts, and the facts from each cleaned file. See the <a href="https://thegodstool.com/pricing" style="${LINK}">pricing page</a>. Paid plans have a 14-day money-back guarantee.</p>
<p style="margin:0 0 10px 0;"><strong>Not sure yet.</strong> That is fine. The free plan stays, and you can come back whenever the work does.</p>
<p style="margin:0;">If something stopped you from getting value in these 14 days, just reply and tell us. A real person reads it, and we would rather fix it than lose you.</p></td></tr>
<tr><td align="center" style="padding:20px 28px 6px 28px;">${btn('https://thegodstool.com/pricing', 'See plans and credits')}</td></tr>
<tr><td style="padding:6px 28px 6px 28px;font-size:14px;line-height:1.6;color:#4a4560;"><p style="margin:0;">Want to check how reliable the tool is first? Our test results are public, including the failures we found and the limits that remain: <a href="https://thegodstool.com/accuracy" style="${LINK}">thegodstool.com/accuracy</a>.</p></td></tr>`
  const text = `${helloText}

Your 14-day trial of The God's Tool ${when}${date}. Here is what happens, so nothing is a surprise.

You will not be charged. No card was added and none is needed. If you do nothing, your account moves to the free plan and your work is kept.

You keep: your sources and pipelines, CSV files and Google Sheets, up to 5,000 rows a run, and the free try-and-clean tools.

What changes until you pick a plan: databases, schedules and email alerts, PDF to data, the daily AI actions, and the facts worked out from each cleaned file.

If you want to carry on, pick what matches how you work:
- Now and then: credits, no subscription. A $2 top-up is over 60 AI actions (about $0.03 each, or Rs 2 per credit in India), and credits never expire. Credits pay for AI actions only, so they do not bring back databases, schedules or PDF to data.
- Every week or month: a plan from $19 a month brings everything back. Paid plans have a 14-day money-back guarantee. https://thegodstool.com/pricing
- Not sure yet: that is fine. The free plan stays, and you can come back whenever the work does.

If something stopped you from getting value in these 14 days, just reply and tell us. A real person reads it, and we would rather fix it than lose you.

Our test results are public, including the failures we found and the limits that remain: https://thegodstool.com/accuracy

Kind regards,
The God's Tool Team
thegodstool.com`
  return { subject: d != null && d >= 0 && d <= 3 ? `Your trial ends ${d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`}: what you keep and what changes` : "Your The God's Tool trial ends soon: what you keep and what changes", html: shell('Trial ending', inner), text }
}


// ── When each email is due, and why one is skipped ──────────────────────────
// All times are worked out here so the admin page and the sender always agree.
export type OutreachState = 'sent' | 'scheduled' | 'due' | 'paused' | 'skipped'
export type OutreachStatus = { state: OutreachState; at?: Date; reason?: string }

const MIN = 60 * 1000
const DAY = 24 * 60 * MIN
const IST = 330 * MIN
// Check-in and trial-ending emails go out between 09:00 and 19:00 Indian time; the welcome email goes straight away.
function inWindow(d: Date): Date {
  const ist = new Date(d.getTime() + IST)
  const h = ist.getUTCHours()
  if (h >= 9 && h < 19) return d
  const day = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + (h >= 19 ? 1 : 0), 10, 0, 0))
  return new Date(day.getTime() - IST)
}

export function dueAt(template: OutreachTemplate, u: { createdAt?: Date | string | null; planExpiresAt?: Date | string | null }): Date | null {
  const created = u.createdAt ? new Date(u.createdAt) : null
  const expires = u.planExpiresAt ? new Date(u.planExpiresAt) : null
  if (template === 'welcome') return created ? new Date(created.getTime() + 5 * MIN) : null
  if (template === 'checkin') return created ? inWindow(new Date(created.getTime() + 2 * DAY)) : null
  return expires ? inWindow(new Date(expires.getTime() - 3 * DAY)) : null
}

export function outreachStatus(
  template: OutreachTemplate,
  u: any,
  settings: { enabled: boolean; startedAt?: Date | string | null },
  now: Date = new Date(),
  isAdmin = false,
): OutreachStatus {
  const sent = (u.outreach || []).find((o: any) => o.template === template)
  if (sent) return { state: 'sent', at: new Date(sent.sentAt) }
  if (isAdmin) return { state: 'skipped', reason: 'Admin account' }
  if (u.outreachOptOut) return { state: 'skipped', reason: 'Opted out' }
  if (u.razorpaySubscriptionId || !['trial'].includes(u.plan)) return { state: 'skipped', reason: u.plan === 'none' ? 'On the free plan, no active trial' : 'Has a paid plan' }
  const expires = u.planExpiresAt ? new Date(u.planExpiresAt) : null
  if (expires && expires.getTime() < now.getTime()) return { state: 'skipped', reason: 'Trial already ended' }
  const at = dueAt(template, u)
  if (!at) return { state: 'skipped', reason: 'No date to schedule from' }
  if ((u.outreachFailures || 0) >= 3) return { state: 'skipped', reason: 'Sending failed 3 times' }
  if (template === 'welcome') {
    const started = settings.startedAt ? new Date(settings.startedAt) : null
    if (started && new Date(u.createdAt).getTime() < started.getTime()) return { state: 'skipped', reason: 'Signed up before automation was switched on' }
    if (!started && !settings.enabled) {
      /* shown as paused below */
    }
    if (now.getTime() > at.getTime() + 2 * DAY) return { state: 'skipped', reason: 'Too late for a welcome email' }
  }
  if (template === 'checkin' && now.getTime() > at.getTime() + 5 * DAY) return { state: 'skipped', reason: 'Too late for a check-in' }
  if (!settings.enabled) return { state: 'paused', at, reason: 'Automatic sending is off' }
  return now.getTime() >= at.getTime() ? { state: 'due', at } : { state: 'scheduled', at }
}
