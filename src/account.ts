// Account deletion and data download. Both run against the same MongoDB the Python service uses.
import mongoose from 'mongoose'
import User from './User'
import { Payment, CreditLedger } from './Payment'

type Db = mongoose.mongo.Db
const oid = (v: any) => {
  try {
    return new mongoose.Types.ObjectId(String(v))
  } catch {
    return null
  }
}

// Workspaces this person owns, with how many OTHER active people are in each.
export async function ownedWorkspaces(db: Db, userId: string) {
  const orgs = await db.collection('organizations').find({ ownerId: String(userId) }).toArray()
  const out: { org: any; others: number }[] = []
  for (const org of orgs) {
    const others = await db.collection('org_members').countDocuments({
      orgId: org._id,
      status: 'active',
      userId: { $ne: String(userId) },
    })
    out.push({ org, others })
  }
  return out
}

// Everything we hold about the person, as plain JSON. Secrets (password hash, session ids, saved
// connection passwords, reset tokens) are left out on purpose.
export async function exportAccount(db: Db, userId: string) {
  const uid = String(userId)
  const user: any = await User.findById(uid).lean()
  const payments = await Payment.find({ userId: uid }).lean()
  const ledger = await CreditLedger.find({ userId: uid }).lean()
  const memberships = await db.collection('org_members').find({ userId: uid }).toArray()
  const orgIds = memberships.map((m: any) => m.orgId)
  const orgs = await db.collection('organizations').find({ _id: { $in: orgIds } }).toArray()
  const mine = { userId: uid }
  const connections = await db.collection('connections').find(mine).project({ credentialsEncrypted: 0 }).toArray()
  const pipelines = await db.collection('pipelines').find(mine).limit(5000).toArray()
  const analysis = await db.collection('analysis_results').find(mine).project({ result: 0 }).limit(5000).toArray()
  const audit = await db.collection('audit_logs').find(mine).sort({ createdAt: -1 }).limit(20000).toArray()
  const runs = await db.collection('runs').countDocuments(mine)
  return {
    exportedAt: new Date().toISOString(),
    note:
      'This file holds the data The Gods Tool stores about your account. Saved connection passwords and your ' +
      'password hash are left out on purpose. The rows inside your own databases and files are not copied here, ' +
      'because they are yours and stay where they are.',
    account: user
      ? {
          id: uid,
          email: user.email,
          name: user.name || null,
          plan: user.plan,
          planExpiresAt: user.planExpiresAt || null,
          credits: user.credits ?? 0,
          signInMethods: [user.password ? 'password' : null, user.googleId ? 'google' : null].filter(Boolean),
          outreachOptOut: !!user.outreachOptOut,
          createdAt: user._id ? new mongoose.Types.ObjectId(uid).getTimestamp().toISOString() : null,
          signedInDevices: (user.sessions || []).map((s: any) => ({ device: s.device, createdAt: s.createdAt })),
        }
      : null,
    payments,
    creditLedger: ledger,
    workspaces: memberships.map((m: any) => ({
      role: m.roleKey,
      status: m.status,
      joinedAt: m.joinedAt,
      name: (orgs.find((o: any) => String(o._id) === String(m.orgId)) as any)?.name || null,
    })),
    dataSources: connections,
    pipelines,
    analysisResults: analysis,
    runCount: runs,
    auditLog: audit,
  }
}

export type DeleteReport = Record<string, number>

// Erases the person. The caller must already have: checked who they are, cancelled the subscription,
// and made sure no other people depend on a workspace they own. Safe to run twice.
export async function deleteAccount(db: Db, userId: string): Promise<DeleteReport> {
  const uid = String(userId)
  const report: DeleteReport = {}
  const add = (k: string, n: number | undefined) => (report[k] = (report[k] || 0) + (n || 0))

  const u: any = await User.findById(uid).select('email').lean()
  const email = u?.email as string | undefined
  const owned = await db.collection('organizations').find({ ownerId: uid }).toArray()
  const orgIds = owned.map((o: any) => o._id)
  const byOrg = orgIds.length ? { orgId: { $in: orgIds } } : null
  const mine = { userId: uid }

  // Uploaded files live in GridFS; remove them before the rows that point at them.
  const files = await db
    .collection('connections')
    .find(byOrg ? { $or: [mine, byOrg] } : mine)
    .project({ config: 1, type: 1 })
    .toArray()
  const bucket = new mongoose.mongo.GridFSBucket(db)
  for (const c of files) {
    const id = oid(c?.config?.fileId)
    if (c.type === 'csv' && id) {
      try {
        await bucket.delete(id)
        add('uploadedFiles', 1)
      } catch {
        /* already gone */
      }
    }
  }

  for (const name of ['connections', 'pipelines', 'analysis_results', 'catalog_metadata', 'audit_logs', 'runs', 'pipeline_locks']) {
    const filter = byOrg ? { $or: [mine, byOrg] } : mine
    add(name, (await db.collection(name).deleteMany(filter)).deletedCount)
  }
  for (const name of ['agent_tokens', 'agent_pair_codes', 'otp_codes', 'org_prefs']) {
    add(name, (await db.collection(name).deleteMany(mine)).deletedCount)
  }
  add('google_sessions', (await db.collection('google_sessions').deleteMany(mine)).deletedCount)
  if (byOrg) {
    add('role_definitions', (await db.collection('role_definitions').deleteMany(byOrg)).deletedCount)
    add('org_keys', (await db.collection('org_keys').deleteMany(byOrg)).deletedCount)
    add('audit_heads', (await db.collection('audit_heads').deleteMany({ _id: { $in: orgIds.map(String) } } as any)).deletedCount)
    add('audit_chain_claims', (await db.collection('audit_chain_claims').deleteMany(byOrg)).deletedCount)
    add('org_invites', (await db.collection('org_invites').deleteMany(byOrg)).deletedCount)
    add('org_members_owned', (await db.collection('org_members').deleteMany(byOrg)).deletedCount)
    add('organizations', (await db.collection('organizations').deleteMany({ _id: { $in: orgIds } })).deletedCount)
  }
  // Teams they only belonged to: they leave, the team keeps its own data.
  add('org_members_left', (await db.collection('org_members').deleteMany(mine)).deletedCount)
  if (email) add('org_invites_for_them', (await db.collection('org_invites').deleteMany({ email })).deletedCount)

  // Credits history is not a tax record. Payment receipts are kept (tax and accounting law), without the name.
  add('creditLedger', (await CreditLedger.deleteMany(mine)).deletedCount)
  add('paymentsNameRemoved', (await Payment.updateMany(mine, { $set: { customerName: null } })).modifiedCount)
  add('user', (await User.deleteOne({ _id: uid })).deletedCount)
  return report
}
