// PhoneOtp: one pending one-time code sent to a mobile number. Only a hash of the code is stored.
// Rows delete themselves after expiry (TTL index).

import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  phone: { type: String, required: true, index: true }, // E.164
  purpose: { type: String, enum: ['register', 'login', 'add'], required: true },
  userId: { type: String, default: null }, // set for 'login' and 'add'
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
})

export default mongoose.model('PhoneOtp', schema)
