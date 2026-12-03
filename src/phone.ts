// phone.ts: number cleaning and one-time-code helpers.

import crypto from 'crypto'
import { parsePhoneNumberFromString } from 'libphonenumber-js'
import PhoneOtp from './PhoneOtp'
import { sendOtpSms } from './sms'

export const OTP_TTL_MS = 10 * 60 * 1000
export const OTP_MAX_ATTEMPTS = 5
export const OTP_RESEND_GAP_MS = 45 * 1000

// Returns the number in international format (+919876543210), or null if it is not a valid number.
// Accepts "+91 98765 43210". A number without "+" is read with defaultCountry (e.g. 'IN').
export function normalizePhone(input: any, defaultCountry?: string): string | null {
  if (typeof input !== 'string' || input.length > 32) return null
  const p = parsePhoneNumberFromString(input.trim(), (defaultCountry || undefined) as any)
  return p && p.isValid() ? p.number : null
}

const hmac = (phone: string, code: string) =>
  crypto
    .createHmac('sha256', process.env.JWT_SECRET || 'dev')
    .update(`${phone}:${code}`)
    .digest('hex')

// Makes and sends a code. Returns false if the last one was sent too recently.
export async function createAndSendOtp(
  phone: string,
  purpose: 'register' | 'login' | 'add',
  userId?: string
): Promise<boolean> {
  const last = await PhoneOtp.findOne({ phone }).sort({ createdAt: -1 })
  if (last && Date.now() - last.createdAt.getTime() < OTP_RESEND_GAP_MS) return false
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0')
  await PhoneOtp.deleteMany({ phone })
  await PhoneOtp.create({
    phone,
    purpose,
    userId: userId || null,
    codeHash: hmac(phone, code),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
  })
  await sendOtpSms(phone, code)
  return true
}

// Checks a code. It is used up on success, and after too many wrong tries.
export async function checkOtp(
  phone: string,
  purpose: 'register' | 'login' | 'add',
  code: any,
  userId?: string
): Promise<boolean> {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return false
  const row = await PhoneOtp.findOne({ phone, purpose })
  if (!row || row.expiresAt.getTime() < Date.now()) return false
  if (userId && row.userId !== userId) return false
  if (row.attempts >= OTP_MAX_ATTEMPTS) {
    await row.deleteOne()
    return false
  }
  const a = Buffer.from(hmac(phone, code))
  const b = Buffer.from(row.codeHash)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    row.attempts += 1
    await row.save()
    return false
  }
  await row.deleteOne()
  return true
}
