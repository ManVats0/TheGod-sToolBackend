// sms.ts: sends the one-time code by SMS through MSG91.
// Settings: MSG91_AUTH_KEY, MSG91_TEMPLATE_ID, optional MSG91_BASE_URL.
// Without MSG91_AUTH_KEY the code is only printed in the server log (local development).
// In production, a missing key makes sending fail loudly instead of silently pretending.

export async function sendOtpSms(phoneE164: string, code: string): Promise<void> {
  const authKey = process.env.MSG91_AUTH_KEY
  const templateId = process.env.MSG91_TEMPLATE_ID
  if (!authKey || !templateId) {
    if (process.env.NODE_ENV === 'production')
      throw new Error('SMS is not configured (MSG91_AUTH_KEY / MSG91_TEMPLATE_ID)')
    console.log(`[dev sms] code for ${phoneE164}: ${code}`)
    return
  }
  const base = process.env.MSG91_BASE_URL || 'https://control.msg91.com/api/v5/otp'
  // MSG91 wants the number as country code + number, without the "+".
  const mobile = phoneE164.replace(/^\+/, '')
  const url = `${base}?template_id=${encodeURIComponent(templateId)}&mobile=${mobile}&otp=${encodeURIComponent(code)}`
  const r = await fetch(url, {
    method: 'POST',
    headers: { authkey: authKey, 'content-type': 'application/json' },
    body: JSON.stringify({ OTP: code }),
  })
  const body: any = await r.json().catch(() => ({}))
  if (!r.ok || body?.type === 'error') {
    console.error('MSG91 send failed:', r.status, JSON.stringify(body).slice(0, 300))
    throw new Error('SMS send failed')
  }
}
