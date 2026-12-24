// User: one account. Plan, credits, trial and payment ids, and the signed-in devices (sessions) used for the login limit.

import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, default: null },
  googleId: { type: String, default: null },
  name: { type: String, default: null },
  resetToken: { type: String, default: null },
  resetTokenExpiry: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  plan: { type: String, enum: ['none', 'trial', 'lite', 'starter', 'pro', 'team', 'enterprise'], default: 'trial' },
  planExpiresAt: { type: Date, default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
  razorpaySubscriptionId: { type: String, default: null },
  // Set when the person pressed Cancel. Billing stops at the end of the paid period; access runs until then.
  cancelRequestedAt: { type: Date, default: null },
  hasUsedTrial: { type: Boolean, default: true },
  credits: { type: Number, default: 0 },
  customCreditsINR: { type: Number, default: 0 },
  customCreditsUSD: { type: Number, default: 0 },
  usdCreditsMigrated: { type: Boolean, default: false },
  aiUsageToday: { type: Number, default: 0 },
  aiUsageDate: { type: String, default: null },
  // When this person last saw the "What's new" updates. Empty until their first visit after this feature.
  // Outreach emails we sent by hand (template + when), so the same one is never sent twice.
  outreach: { type: [{ template: String, sentAt: { type: Date, default: Date.now } }], default: [] },
  outreachOptOut: { type: Boolean, default: false },
  outreachFailures: { type: Number, default: 0 },
  updatesSeenAt: { type: Date, default: null },
  sessions: {
    type: [
      {
        sessionId: { type: String, required: true },
        device: { type: String, default: 'Unknown device' },
        createdAt: { type: Date, default: Date.now },
        lastActive: { type: Date, default: Date.now },
      },
    ],
    default: [],
  },
})

export default mongoose.model('User', userSchema)
