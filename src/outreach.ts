// Outreach: the two emails we send by hand to trial users, built per person.
// Plain facts only (no card was taken, free plan limits, credits never expire). Sent from the admin page.

export type OutreachTemplate = 'checkin' | 'ending'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const OUTREACH_TEMPLATES: OutreachTemplate[] = ['checkin', 'ending']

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
  opts: { name?: string | null; daysLeft?: number | null },
): { subject: string; html: string; text: string } {
  const fn = firstName(opts.name)
  const hello = fn ? `Hello ${esc(fn)},` : 'Hello,'
  const helloText = fn ? `Hello ${fn},` : 'Hello,'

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
  const inner = `
<tr><td style="${P}">
<p style="margin:0 0 16px 0;">${hello}</p>
<p style="margin:0 0 16px 0;">Your 14-day trial of The God's Tool ${when}. Here is what to expect.</p>
<p style="margin:0 0 16px 0;"><strong>You will not be charged.</strong> No card was added to your account, and none is needed to continue. When the trial ends, your account moves to the free plan: 3 sources, CSV files up to 5 MB, 5,000 rows per run and 1 pipeline. Your work is kept.</p>
<p style="margin:0 0 8px 0;font-weight:bold;">If you need more than that, you have two options:</p>
</td></tr>
${BOX_OPEN}<p style="margin:0 0 10px 0;"><strong style="color:#3b1d8f;">A monthly plan.</strong> See the plans on the <a href="https://thegodstool.com/pricing" style="${LINK}">pricing page</a>.</p>
<p style="margin:0;"><strong style="color:#3b1d8f;">Custom credits, no subscription.</strong> You choose the amount, starting from a $2 top-up (about $0.03 per AI action, or Rs 2 per credit in India). Credits never expire, so one purchase covers you for as long as you need it. You can top up from the Billing page after you sign in.</p>${BOX_CLOSE}
<tr><td style="padding:18px 28px 6px 28px;font-size:15px;line-height:1.6;"><p style="margin:0 0 12px 0;">Need a larger amount of credits at a better rate? Reply to this email with how much you expect to use and we will send you a price.</p>
<p style="margin:0;">To check how reliable the tool is before you decide, our test results are public, including the failures we found and fixed and the limits that remain.</p></td></tr>
<tr><td align="center" style="padding:20px 28px 6px 28px;">${btn('https://thegodstool.com/accuracy', 'See our test results')}</td></tr>`
  const text = `${helloText}

Your 14-day trial of The God's Tool ${when}. Here is what to expect.

You will not be charged. No card was added to your account, and none is needed to continue. When the trial ends, your account moves to the free plan: 3 sources, CSV files up to 5 MB, 5,000 rows per run and 1 pipeline. Your work is kept.

If you need more than that, you have two options:
1. A monthly plan: https://thegodstool.com/pricing
2. Custom credits, no subscription. You choose the amount, starting from a $2 top-up (about $0.03 per AI action, or Rs 2 per credit in India). Credits never expire, so one purchase covers you for as long as you need it. Top up from the Billing page after you sign in.

Need a larger amount of credits at a better rate? Reply with how much you expect to use and we will send you a price.

Our test results are public, including the failures we found and fixed and the limits that remain: https://thegodstool.com/accuracy

Kind regards,
The God's Tool Team
thegodstool.com`
  return { subject: "Your The God's Tool trial ends soon: what happens next", html: shell('Trial ending', inner), text }
}
