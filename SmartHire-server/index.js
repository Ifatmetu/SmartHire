import express from 'express'
import cors from 'cors'
import { MongoClient, ObjectId } from 'mongodb'
import { z } from 'zod'
import { createHmac, timingSafeEqual } from 'node:crypto'
import 'dotenv/config'

const app = express()
const port = process.env.PORT || 5000

app.use(cors())

const uri = process.env.MONGODB_URI

if (!uri) {
  console.error('MONGODB_URI is missing. Add it to .env (see AGENTS.md).')
  process.exit(1)
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 })

export async function connectToMongoDB() {
  await client.connect()
  console.log('You successfully connected to MongoDB!')
  return client
}

const connectedClient = await connectToMongoDB()
const database = connectedClient.db('SmartHiredb')
const users = database.collection('user')
const jobs = database.collection('jobs')
const applications = database.collection('applications')
const companies = database.collection('companies')
const savedJobs = database.collection('savedJobs')
const subscriptions = database.collection('subscriptions')
const payments = database.collection('payments')
const notifications = database.collection('notifications')
const settings = database.collection('settings')

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship']
const JOB_CATEGORIES = [
  'Engineering & Tech',
  'Design',
  'Marketing',
  'Sales',
  'Finance',
  'Human Resources',
  'Customer Support',
  'Operations',
  'Other',
]
const EXPERIENCE_LEVELS = ['Entry level', 'Junior', 'Mid level', 'Senior', 'Lead / Principal']
const SALARY_FREQUENCIES = ['per hour', 'per day', 'per week', 'per month', 'per year']
const CURRENCIES = ['Taka', 'EUR', 'USD', 'GBP', 'CAD', 'AUD', 'INR']
const JOB_STATUSES = ['draft', 'published', 'closed']
const COMPANY_STATUSES = ['pending', 'approved', 'rejected']
const EMPLOYEE_COUNTS = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']
const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Rejected',
  'Offered',
]
const MAX_RESUME_BYTES = 5 * 1024 * 1024
const RESUME_EXTENSIONS = ['pdf', 'doc', 'docx']
const RESUME_MIME_TYPES = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

const FREE_APPLICATION_LIMIT = 3
const FREE_JOB_POST_LIMIT = 3

const PLAN_CATALOG = {
  seeker: {
    free: {
      id: 'seeker-free',
      role: 'seeker',
      name: 'Free',
      price: 0,
      currency: 'USD',
      applicationLimit: FREE_APPLICATION_LIMIT,
      savedJobLimit: 10,
      features: [
        'Browse and save up to 10 jobs',
        `Apply to ${FREE_APPLICATION_LIMIT} jobs free`,
        'Basic profile',
        'Email alerts',
      ],
    },
    unlimited: {
      id: 'seeker-unlimited',
      role: 'seeker',
      name: 'Unlimited',
      price: 0,
      currency: 'USD',
      applicationLimit: null,
      savedJobLimit: null,
      unlimited: true,
      features: [
        'Unlimited applications',
        'Unlimited saved jobs',
        'Application tracking',
        'One-time payment — no subscription',
      ],
    },
    // Legacy subscription plans are kept only so existing records still
    // resolve. They are hidden from pricing and cannot be purchased.
    pro: {
      id: 'seeker-pro',
      role: 'seeker',
      name: 'Pro',
      price: 19,
      currency: 'USD',
      applicationLimit: 30,
      savedJobLimit: null,
      hidden: true,
      features: [
        'Apply to up to 30 jobs per month',
        'Unlimited saved jobs',
        'Application tracking',
        'Salary insights',
      ],
    },
    premium: {
      id: 'seeker-premium',
      role: 'seeker',
      name: 'Premium',
      price: 39,
      currency: 'USD',
      applicationLimit: null,
      savedJobLimit: null,
      hidden: true,
      features: [
        'Everything in Pro',
        'Unlimited applications',
        'Profile boost to recruiters',
        'Early access to new jobs',
        'Priority support',
      ],
    },
  },
  recruiter: {
    free: {
      id: 'recruiter-free',
      role: 'recruiter',
      name: 'Free',
      price: 0,
      currency: 'USD',
      jobPostLimit: FREE_JOB_POST_LIMIT,
      features: [
        `Post up to ${FREE_JOB_POST_LIMIT} jobs free`,
        'Basic applicant management',
        'Standard listing visibility',
      ],
    },
    unlimited: {
      id: 'recruiter-unlimited',
      role: 'recruiter',
      name: 'Unlimited',
      price: 0,
      currency: 'USD',
      jobPostLimit: null,
      unlimited: true,
      features: [
        'Unlimited job posts',
        'Applicant tracking',
        'One-time payment — no subscription',
      ],
    },
    // Legacy subscription plans are kept only so existing records still
    // resolve. They are hidden from pricing and cannot be purchased.
    growth: {
      id: 'recruiter-growth',
      role: 'recruiter',
      name: 'Growth',
      price: 49,
      currency: 'USD',
      jobPostLimit: 10,
      hidden: true,
      features: [
        'Up to 10 active job posts',
        'Applicant tracking',
        'Basic analytics',
        'Email support',
      ],
    },
    enterprise: {
      id: 'recruiter-enterprise',
      role: 'recruiter',
      name: 'Enterprise',
      price: 149,
      currency: 'USD',
      jobPostLimit: 50,
      hidden: true,
      features: [
        'Up to 50 active job posts',
        'Advanced analytics',
        'Featured listings',
        'Team collaboration',
        'Custom branding',
        'Priority support',
      ],
    },
  },
}

const DEFAULT_BILLING_SETTINGS = {
  seekerPriceCents: 1000,
  recruiterPriceCents: 1000,
  currency: 'usd',
}

const STRIPE_PRICE_ENV = {
  'seeker.pro': 'STRIPE_PRICE_SEEKER_PRO',
  'seeker.premium': 'STRIPE_PRICE_SEEKER_PREMIUM',
  'recruiter.growth': 'STRIPE_PRICE_RECRUITER_GROWTH',
  'recruiter.enterprise': 'STRIPE_PRICE_RECRUITER_ENTERPRISE',
}

const jobSchema = z.object({
  title: z.string().trim().min(3).max(120),
  companyName: z.string().trim().min(2).max(120),
  companyId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid company id.')
    .optional(),
  category: z.enum(JOB_CATEGORIES),
  jobType: z.enum(JOB_TYPES),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  vacancies: z.number().int().min(1).max(999),
  isRemote: z.boolean(),
  location: z.string().trim().min(2).max(120),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  currency: z.enum(CURRENCIES),
  minSalary: z.number().min(0).nullable(),
  maxSalary: z.number().min(0).nullable(),
  frequency: z.enum(SALARY_FREQUENCIES),
  responsibilities: z.string().trim().min(20).max(5000),
  qualifications: z.string().trim().min(10).max(5000),
  skills: z.array(z.string().trim().min(1).max(60)).max(50),
  benefits: z.string().trim().max(2000),
  status: z.enum(JOB_STATUSES),
}).superRefine((data, ctx) => {
  if (
    data.minSalary !== null &&
    data.maxSalary !== null &&
    data.minSalary > data.maxSalary
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['maxSalary'],
      message: 'Maximum salary must be greater than or equal to the minimum.',
    })
  }
})

const companySchema = z.object({
  name: z.string().trim().min(2).max(120),
  industry: z.string().trim().min(2).max(80),
  website: z.string().trim().url().nullable().optional(),
  location: z.string().trim().min(2).max(120),
  employeeCount: z.enum(EMPLOYEE_COUNTS),
  logoUrl: z.string().trim().url().nullable().optional(),
  description: z.string().trim().min(10).max(2000),
})

const resumeUploadSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().max(120).default(''),
  size: z.number().int().positive().max(MAX_RESUME_BYTES),
  data: z.string().min(1).max(8_000_000),
})

const applicationSchema = z.object({
  jobId: z.string().trim().min(1),
  resume: resumeUploadSchema,
})

const applicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
})

const jobStatusSchema = z.object({
  status: z.enum(JOB_STATUSES),
})

const savedJobSchema = z.object({
  jobId: z.string().trim().min(1),
})

const checkoutSchema = z.object({
  planId: z.string().trim().min(1),
})

const billingSettingsSchema = z.object({
  seekerPriceCents: z.number().int().min(0).max(100_000_000),
  recruiterPriceCents: z.number().int().min(0).max(100_000_000),
})

const companyStatusSchema = z.object({
  status: z.enum(COMPANY_STATUSES),
})

const userUpdateSchema = z.object({
  role: z.enum(['seeker', 'recruiter']).optional(),
  suspended: z.boolean().optional(),
})

function toClient(doc) {
  if (!doc) return null
  const { _id, ...rest } = doc
  return { id: _id?.toString?.() ?? String(_id), ...rest }
}

function getPlan(role, planId) {
  return PLAN_CATALOG[role]?.[planId] ?? null
}

async function getBillingSettings() {
  const existing = await settings.findOne({ key: 'billing' })
  if (existing) return existing

  const now = new Date()
  await settings.updateOne(
    { key: 'billing' },
    {
      $setOnInsert: {
        key: 'billing',
        ...DEFAULT_BILLING_SETTINGS,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true }
  )

  return settings.findOne({ key: 'billing' })
}

function publicBillingSettings(doc) {
  return {
    seekerPriceCents: doc.seekerPriceCents,
    recruiterPriceCents: doc.recruiterPriceCents,
    currency: doc.currency,
  }
}

function getUpgradePriceCents(role, billing) {
  return role === 'seeker'
    ? billing.seekerPriceCents
    : billing.recruiterPriceCents
}

function getUserContext(req) {
  const secret = process.env.SMART_HIRE_API_SECRET

  if (secret && req.get('x-smart-hire-api-key') !== secret) {
    return null
  }

  const id = req.get('x-user-id')
  const role = req.get('x-user-role')

  if (!id || !role) return null

  return {
    id,
    role,
    name: req.get('x-user-name') || '',
    email: req.get('x-user-email') || '',
  }
}

function userContext(req, res) {
  const user = getUserContext(req)
  if (!user) {
    res.status(401).json({ error: 'Unauthorized API request.' })
  }
  return user
}

function requireRole(res, user, roles, message) {
  if (!roles.includes(user.role)) {
    res.status(403).json({ error: message })
    return false
  }
  return true
}

async function getSubscription(ownerId, ownerRole) {
  const existing = await subscriptions.findOne({ ownerId, ownerRole })
  if (existing) return existing

  const now = new Date()
  await subscriptions.updateOne(
    { ownerId, ownerRole },
    {
      $setOnInsert: {
        ownerId,
        ownerRole,
        planId: 'free',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true }
  )

  return subscriptions.findOne({ ownerId, ownerRole })
}

async function activatePlan({
  ownerId,
  ownerRole,
  planId,
  status = 'active',
  stripeCustomerId,
  stripeSubscriptionId,
  stripeSubscriptionItemId,
  currentPeriodEnd,
}) {
  const now = new Date()
  const clearingStripe = planId === 'free'
  const update = {
    $set: {
      planId,
      status,
      updatedAt: now,
      ...(stripeCustomerId ? { stripeCustomerId } : {}),
      ...(!clearingStripe && stripeSubscriptionId
        ? { stripeSubscriptionId }
        : {}),
      ...(!clearingStripe && stripeSubscriptionItemId
        ? { stripeSubscriptionItemId }
        : {}),
      ...(!clearingStripe && currentPeriodEnd ? { currentPeriodEnd } : {}),
    },
  }

  if (clearingStripe) {
    update.$unset = {
      stripeSubscriptionId: '',
      stripeSubscriptionItemId: '',
      currentPeriodEnd: '',
    }
  }

  await subscriptions.updateOne(
    { ownerId, ownerRole },
    { ...update, $setOnInsert: { ownerId, ownerRole, createdAt: now } },
    { upsert: true }
  )
}

async function recordPayment({
  ownerId,
  ownerRole,
  planId,
  amountCents,
  currency,
  transactionId,
  status = 'paid',
  stripeInvoiceId,
}) {
  if (!transactionId) return

  await payments.updateOne(
    { transactionId },
    {
      $setOnInsert: {
        ownerId,
        ownerRole,
        planId,
        amountCents: Number(amountCents ?? 0),
        currency: currency || 'usd',
        status,
        provider: 'stripe',
        transactionId,
        ...(stripeInvoiceId ? { stripeInvoiceId } : {}),
        createdAt: new Date(),
      },
    },
    { upsert: true }
  )
}

async function createNotification(userId, notification) {
  await notifications.insertOne({
    userId,
    read: false,
    createdAt: new Date(),
    ...notification,
  })
}

async function fulfillCheckoutSession(session) {
  const ownerId = session.metadata?.ownerId || session.client_reference_id
  const ownerRole = session.metadata?.ownerRole
  const planId = session.metadata?.planId
  const plan = getPlan(ownerRole, planId)
  const paid = session.payment_status === 'paid'

  if (!ownerId || !plan) return null
  if (plan.unlimited && !paid) return null

  const subscriptionId =
    typeof session.subscription === 'string'
      ? session.subscription
      : session.subscription?.id
  const customerId =
    typeof session.customer === 'string'
      ? session.customer
      : session.customer?.id

  let periodEnd = null
  let itemId = null

  if (subscriptionId) {
    const stripeSubscription = await stripeRequest(
      'GET',
      `subscriptions/${encodeURIComponent(subscriptionId)}`
    )
    periodEnd = subscriptionPeriodEnd(stripeSubscription)
    itemId = stripeSubscription.items?.data?.[0]?.id ?? null
  }

  await activatePlan({
    ownerId,
    ownerRole,
    planId,
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscriptionId,
    stripeSubscriptionItemId: itemId,
    currentPeriodEnd: periodEnd,
  })

  const amountTotal = Number(session.amount_total ?? 0)
  const alreadyRecorded =
    paid && session.id ? await payments.findOne({ transactionId: session.id }) : null

  if (paid && session.id) {
    await recordPayment({
      ownerId,
      ownerRole,
      planId,
      amountCents: amountTotal,
      currency: session.currency,
      transactionId: session.id,
    })
  }

  if (!plan.unlimited || !alreadyRecorded) {
    await createNotification(ownerId, {
      type: 'payment',
      title: plan.unlimited ? 'Unlimited access unlocked' : 'Subscription activated',
      message: plan.unlimited
        ? 'Your one-time payment was received. You now have unlimited access.'
        : `Your ${plan.name} plan is now active.`,
    })
  }

  return { plan, ownerId, ownerRole }
}

async function applicationLimitReached(user) {
  const subscription = await getSubscription(user.id, 'seeker')
  const plan = getPlan('seeker', subscription.planId) ?? PLAN_CATALOG.seeker.free

  if (plan.applicationLimit === null) return null

  const used = await applications.countDocuments({ seekerId: user.id })

  return used >= plan.applicationLimit
    ? { used, limit: plan.applicationLimit }
    : null
}

async function savedJobLimitReached(user) {
  const subscription = await getSubscription(user.id, 'seeker')
  const plan = getPlan('seeker', subscription.planId) ?? PLAN_CATALOG.seeker.free

  if (plan.savedJobLimit === null) return null

  const used = await savedJobs.countDocuments({ seekerId: user.id })

  return used >= plan.savedJobLimit
    ? { used, limit: plan.savedJobLimit }
    : null
}

async function jobLimitReached(user, excludeId) {
  const subscription = await getSubscription(user.id, 'recruiter')
  const plan =
    getPlan('recruiter', subscription.planId) ?? PLAN_CATALOG.recruiter.free

  if (plan.jobPostLimit === null) return null

  const filter = {
    recruiterId: user.id,
    ...(excludeId ? { _id: { $ne: new ObjectId(excludeId) } } : {}),
  }
  const used = await jobs.countDocuments(filter)

  return used >= plan.jobPostLimit
    ? { used, limit: plan.jobPostLimit }
    : null
}

async function resolveCompanyForJob(user, input) {
  if (input.companyId) {
    if (!ObjectId.isValid(input.companyId)) {
      return { error: 'Invalid company id.' }
    }

    const company = await companies.findOne({
      _id: new ObjectId(input.companyId),
    })

    if (!company) return { error: 'Company not found.' }
    if (company.status !== 'approved') {
      return { error: 'Your company must be approved before posting jobs.' }
    }
    if (user.role !== 'admin' && company.recruiterId !== user.id) {
      return { error: 'You can only post jobs for your own company.' }
    }

    return { companyId: input.companyId, companyName: company.name }
  }

  const ownCompany = await companies.findOne({ recruiterId: user.id })

  if (ownCompany && ownCompany.status !== 'approved') {
    return {
      error: 'Your company registration must be approved before posting jobs.',
    }
  }

  if (ownCompany) {
    return {
      companyId: ownCompany._id.toString(),
      companyName: ownCompany.name,
    }
  }

  // Legacy jobs were created with a free-text company name before company
  // registration existed. Keep accepting those until a company is registered.
  return { companyId: null, companyName: input.companyName }
}

function appendStripeParams(params, target, prefix = '') {
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue

    const name = prefix ? `${prefix}[${key}]` : key

    if (Array.isArray(value)) {
      value.forEach((item, index) =>
        appendStripeParams({ [index]: item }, target, name)
      )
    } else if (typeof value === 'object') {
      appendStripeParams(value, target, name)
    } else {
      target.append(name, String(value))
    }
  }
}

async function stripeRequest(method, path, params) {
  const key = process.env.STRIPE_SECRET_KEY

  if (!key) throw new Error('STRIPE_SECRET_KEY is not set.')

  const headers = {
    Authorization: `Bearer ${key}`,
  }
  const init = { method, headers }

  if (method !== 'GET' && method !== 'HEAD') {
    const body = new URLSearchParams()
    if (params) appendStripeParams(params, body)
    headers['Content-Type'] = 'application/x-www-form-urlencoded'
    init.body = body.toString()
  }

  const response = await fetch(`https://api.stripe.com/v1/${path}`, init)

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error?.message || `Stripe request failed (${response.status}).`)
  }

  return data
}

function verifyStripeSignature(payload, header, secret) {
  if (!header || !secret) return false

  const entries = header.split(',').map((part) => {
    const separator = part.indexOf('=')
    return [part.slice(0, separator), part.slice(separator + 1)]
  })
  const timestamp = entries.find(([key]) => key === 't')?.[1]
  const signatures = entries
    .filter(([key]) => key === 'v1')
    .map(([, value]) => value)

  if (!timestamp || signatures.length === 0) return false

  const expected = createHmac('sha256', secret)
    .update(`${timestamp}.${payload}`)
    .digest('hex')
  const expectedBuffer = Buffer.from(expected)

  return signatures.some((signature) => {
    const actual = Buffer.from(signature)
    return (
      actual.length === expectedBuffer.length &&
      timingSafeEqual(actual, expectedBuffer)
    )
  })
}

function planIdForStripePrice(priceId) {
  if (!priceId) return null

  for (const [key, envName] of Object.entries(STRIPE_PRICE_ENV)) {
    if (process.env[envName] === priceId) return key.split('.')[1]
  }

  return null
}

function subscriptionPeriodEnd(stripeSubscription) {
  const seconds =
    stripeSubscription?.items?.data?.[0]?.current_period_end ??
    stripeSubscription?.current_period_end

  return seconds ? new Date(Number(seconds) * 1000) : null
}

// Stripe needs the unparsed body to verify its signature, so this route must be
// registered before express.json() below.
app.post(
  '/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const payload = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : ''

    if (
      !verifyStripeSignature(
        payload,
        req.get('stripe-signature'),
        process.env.STRIPE_WEBHOOK_SECRET
      )
    ) {
      return res.status(400).json({ error: 'Invalid Stripe signature.' })
    }

    let event
    try {
      event = JSON.parse(payload)
    } catch {
      return res.status(400).json({ error: 'Invalid webhook payload.' })
    }

    try {
      if (event.type === 'checkout.session.completed') {
        await fulfillCheckoutSession(event.data.object)
      }

      if (event.type === 'invoice.paid') {
        const invoice = event.data.object
        const subscriptionId =
          typeof invoice.subscription === 'string'
            ? invoice.subscription
            : invoice.subscription?.id
        const subscription = subscriptionId
          ? await subscriptions.findOne({ stripeSubscriptionId: subscriptionId })
          : null

        if (subscription) {
          await recordPayment({
            ownerId: subscription.ownerId,
            ownerRole: subscription.ownerRole,
            planId: subscription.planId,
            amountCents: invoice.amount_paid,
            currency: invoice.currency,
            transactionId: invoice.id,
            stripeInvoiceId: invoice.id,
          })
        }
      }

      if (
        event.type === 'customer.subscription.updated' ||
        event.type === 'customer.subscription.deleted'
      ) {
        const stripeSubscription = event.data.object
        const subscription = await subscriptions.findOne({
          stripeSubscriptionId: stripeSubscription.id,
        })

        if (subscription) {
          const active = ['active', 'trialing'].includes(stripeSubscription.status)
          const priceId = stripeSubscription.items?.data?.[0]?.price?.id
          const nextPlanId = active
            ? planIdForStripePrice(priceId) ?? subscription.planId
            : 'free'

          await activatePlan({
            ownerId: subscription.ownerId,
            ownerRole: subscription.ownerRole,
            planId: nextPlanId,
            status: active ? 'active' : 'canceled',
            stripeSubscriptionId: stripeSubscription.id,
            stripeSubscriptionItemId:
              stripeSubscription.items?.data?.[0]?.id ?? null,
            currentPeriodEnd: subscriptionPeriodEnd(stripeSubscription),
          })
        }
      }
    } catch (error) {
      console.error('Failed to process Stripe webhook', error)
      return res.status(500).json({ error: 'Webhook processing failed.' })
    }

    return res.json({ received: true })
  }
)

app.use(express.json({ limit: '8mb' }))

await Promise.all([
  applications.createIndex({ jobId: 1, seekerId: 1 }, { unique: true }),
  savedJobs.createIndex({ seekerId: 1, jobId: 1 }, { unique: true }),
  companies.createIndex({ recruiterId: 1 }, { unique: true }),
  subscriptions.createIndex({ ownerId: 1, ownerRole: 1 }, { unique: true }),
  payments.createIndex({ transactionId: 1 }, { unique: true }),
  notifications.createIndex({ userId: 1, createdAt: -1 }),
  settings.createIndex({ key: 1 }, { unique: true }),
])

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.get('/plans', (req, res) => {
  res.json(PLAN_CATALOG)
})

app.get('/billing/settings', async (req, res) => {
  const billing = await getBillingSettings()
  res.json(publicBillingSettings(billing))
})

app.patch('/billing/settings', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['admin'], 'Only admins can change billing prices.')) {
    return
  }

  const parsed = billingSettingsSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Enter valid prices in cents.' })
  }

  const now = new Date()
  await settings.updateOne(
    { key: 'billing' },
    {
      $set: {
        ...parsed.data,
        currency: 'usd',
        updatedAt: now,
      },
      $setOnInsert: { key: 'billing', createdAt: now },
    },
    { upsert: true }
  )

  const billing = await getBillingSettings()
  return res.json(publicBillingSettings(billing))
})

app.get('/users', async (req, res) => {
  const cursor = users.find({})
  const result = await cursor.toArray()
  res.send(result)
})

app.patch('/users/:id', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['admin'], 'Only admins can manage users.')) return

  const parsed = userUpdateSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Please check the user details.',
      issues: parsed.error.issues,
    })
  }

  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid user id.' })
  }

  const update = {}
  if (parsed.data.role) update.role = parsed.data.role
  if (parsed.data.suspended !== undefined) {
    update.suspended = parsed.data.suspended
    update.status = parsed.data.suspended ? 'suspended' : 'active'
  }

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ error: 'Nothing to update.' })
  }

  const result = await users.updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: update }
  )

  if (result.matchedCount === 0) {
    return res.status(404).json({ error: 'User not found.' })
  }

  return res.json({ id: req.params.id, ...update })
})

app.get('/jobs', async (req, res) => {
  const filter = {}
  if (typeof req.query.status === 'string') {
    filter.status = req.query.status
  }

  const result = await jobs.find(filter).sort({ createdAt: -1 }).toArray()
  res.send(result.map(toClient))
})

app.post('/jobs', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['recruiter', 'admin'], 'Only recruiters can post jobs.')) {
    return
  }

  const parsed = jobSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Please check the job details.',
      issues: parsed.error.issues,
    })
  }

  const company = await resolveCompanyForJob(user, parsed.data)
  if (company.error) {
    return res.status(403).json({ error: company.error })
  }

  if (user.role === 'recruiter') {
    const limit = await jobLimitReached(user)
    if (limit) {
      return res.status(409).json({
        error: `Your free plan includes ${limit.limit} job posts. Pay once from Billing to unlock unlimited posts.`,
        usage: limit,
      })
    }
  }

  const now = new Date()
  const result = await jobs.insertOne({
    ...parsed.data,
    companyId: company.companyId,
    companyName: company.companyName,
    recruiterId: user.id,
    recruiterName: user.name,
    recruiterEmail: user.email,
    applicantsCount: 0,
    createdAt: now,
    updatedAt: now,
  })

  return res.status(201).json({ id: result.insertedId.toString() })
})

app.patch('/jobs/:id', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['recruiter', 'admin'], 'Only recruiters can update jobs.')) {
    return
  }

  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid job id.' })
  }

  const parsed = jobSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Please check the job details.',
      issues: parsed.error.issues,
    })
  }

  const objectId = new ObjectId(req.params.id)
  const job = await jobs.findOne({ _id: objectId })

  if (!job) {
    return res.status(404).json({ error: 'Job not found.' })
  }

  if (user.role !== 'admin' && job.recruiterId !== user.id) {
    return res.status(403).json({
      error: 'You can only update your own job posts.',
    })
  }

  const company = await resolveCompanyForJob(user, {
    ...parsed.data,
    companyId: parsed.data.companyId ?? job.companyId,
  })
  if (company.error) {
    return res.status(403).json({ error: company.error })
  }

  if (
    parsed.data.status === 'published' &&
    job.status !== 'published' &&
    user.role === 'recruiter'
  ) {
    const limit = await jobLimitReached(user, req.params.id)
    if (limit) {
      return res.status(409).json({
        error: `Your free plan includes ${limit.limit} job posts. Pay once from Billing to unlock unlimited posts.`,
        usage: limit,
      })
    }
  }

  await jobs.updateOne(
    { _id: objectId },
    {
      $set: {
        ...parsed.data,
        companyId: company.companyId,
        companyName: company.companyName,
        updatedAt: new Date(),
      },
    }
  )

  return res.json({ id: req.params.id })
})

app.patch('/jobs/:id/status', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['recruiter', 'admin'], 'Only recruiters can manage jobs.')) {
    return
  }

  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid job id.' })
  }

  const parsed = jobStatusSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid job status.' })
  }

  const objectId = new ObjectId(req.params.id)
  const job = await jobs.findOne({ _id: objectId })

  if (!job) {
    return res.status(404).json({ error: 'Job not found.' })
  }

  if (user.role !== 'admin' && job.recruiterId !== user.id) {
    return res.status(403).json({ error: 'You can only manage your own job posts.' })
  }

  if (
    parsed.data.status === 'published' &&
    job.status !== 'published' &&
    user.role === 'recruiter'
  ) {
    const limit = await jobLimitReached(user, req.params.id)
    if (limit) {
      return res.status(409).json({
        error: `Your free plan includes ${limit.limit} job posts. Pay once from Billing to unlock unlimited posts.`,
        usage: limit,
      })
    }
  }

  await jobs.updateOne(
    { _id: objectId },
    { $set: { status: parsed.data.status, updatedAt: new Date() } }
  )

  return res.json({ id: req.params.id, status: parsed.data.status })
})

app.delete('/jobs/:id', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['recruiter', 'admin'], 'Only recruiters can delete jobs.')) {
    return
  }

  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid job id.' })
  }

  const objectId = new ObjectId(req.params.id)
  const job = await jobs.findOne({ _id: objectId })

  if (!job) {
    return res.status(404).json({ error: 'Job not found.' })
  }

  if (user.role !== 'admin' && job.recruiterId !== user.id) {
    return res.status(403).json({ error: 'You can only delete your own job posts.' })
  }

  await Promise.all([
    jobs.deleteOne({ _id: objectId }),
    applications.deleteMany({ jobId: req.params.id }),
    savedJobs.deleteMany({ jobId: req.params.id }),
  ])

  return res.json({ id: req.params.id, deleted: true })
})

app.get('/companies', async (req, res) => {
  const user = getUserContext(req)
  const mine = req.query.mine === 'true'
  const requestedStatus =
    typeof req.query.status === 'string' ? req.query.status : undefined
  const filter = {}

  if (mine) {
    if (!user) {
      return res.status(401).json({ error: 'You must be signed in.' })
    }
    filter.recruiterId = user.id
    if (COMPANY_STATUSES.includes(requestedStatus)) {
      filter.status = requestedStatus
    }
  } else if (user?.role === 'admin' && COMPANY_STATUSES.includes(requestedStatus)) {
    filter.status = requestedStatus
  } else {
    filter.status = 'approved'
  }

  const result = await companies.find(filter).sort({ createdAt: -1 }).toArray()
  res.json(result.map(toClient))
})

app.post('/companies', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['recruiter', 'admin'], 'Only recruiters can register companies.')) {
    return
  }

  const parsed = companySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Please check the company details.',
      issues: parsed.error.issues,
    })
  }

  const existing = await companies.findOne({ recruiterId: user.id })
  if (existing) {
    return res.status(409).json({ error: 'You already have a registered company.' })
  }

  const now = new Date()
  const result = await companies.insertOne({
    ...parsed.data,
    recruiterId: user.id,
    recruiterEmail: user.email,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  })

  await createNotification(user.id, {
    type: 'company',
    title: 'Company submitted',
    message: `${parsed.data.name} is awaiting admin approval.`,
  })

  return res.status(201).json({ id: result.insertedId.toString(), status: 'pending' })
})

app.patch('/companies/:id', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['recruiter', 'admin'], 'Only recruiters can edit companies.')) {
    return
  }

  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid company id.' })
  }

  const parsed = companySchema.partial().safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Please check the company details.',
      issues: parsed.error.issues,
    })
  }

  const objectId = new ObjectId(req.params.id)
  const company = await companies.findOne({ _id: objectId })

  if (!company) {
    return res.status(404).json({ error: 'Company not found.' })
  }

  if (user.role !== 'admin' && company.recruiterId !== user.id) {
    return res.status(403).json({ error: 'You can only edit your own company.' })
  }

  await companies.updateOne(
    { _id: objectId },
    { $set: { ...parsed.data, updatedAt: new Date() } }
  )

  return res.json({ id: req.params.id })
})

app.patch('/companies/:id/status', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['admin'], 'Only admins can review companies.')) return

  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid company id.' })
  }

  const parsed = companyStatusSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid company status.' })
  }

  const objectId = new ObjectId(req.params.id)
  const company = await companies.findOne({ _id: objectId })

  if (!company) {
    return res.status(404).json({ error: 'Company not found.' })
  }

  await companies.updateOne(
    { _id: objectId },
    {
      $set: {
        status: parsed.data.status,
        reviewedAt: new Date(),
        reviewedBy: user.id,
        updatedAt: new Date(),
      },
    }
  )

  await createNotification(company.recruiterId, {
    type: 'company',
    title: `Company ${parsed.data.status}`,
    message: `${company.name} is now ${parsed.data.status}.`,
  })

  return res.json({ id: req.params.id, status: parsed.data.status })
})

app.get('/applications', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  const filter = {}
  if (user.role === 'seeker') filter.seekerId = user.id
  else if (user.role === 'recruiter') filter.recruiterId = user.id

  const result = await applications
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray()

  res.json(
    result.map((application) => {
      const clientApplication = { ...application }
      delete clientApplication.resumeData
      return toClient(clientApplication)
    })
  )
})

app.post('/applications', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['seeker'], 'Only job seekers can apply to jobs.')) {
    return
  }

  const parsed = applicationSchema.safeParse(req.body)
  if (!parsed.success || !ObjectId.isValid(parsed.data.jobId)) {
    return res.status(400).json({
      error: 'A valid job and CV or resume are required.',
    })
  }

  const resume = parsed.data.resume
  const extension = resume.fileName.toLowerCase().split('.').pop()
  if (!extension || !RESUME_EXTENSIONS.includes(extension)) {
    return res.status(400).json({
      error: 'Upload your CV or resume as a PDF, DOC, or DOCX file.',
    })
  }

  const resumeBytes = Buffer.from(resume.data, 'base64')
  if (
    resumeBytes.length === 0 ||
    resumeBytes.length !== resume.size ||
    resumeBytes.length > MAX_RESUME_BYTES
  ) {
    return res.status(400).json({
      error: 'The CV or resume must be a valid file up to 5 MB.',
    })
  }

  const objectId = new ObjectId(parsed.data.jobId)
  const job = await jobs.findOne({ _id: objectId })

  if (!job) {
    return res.status(404).json({ error: 'Job not found.' })
  }

  if (job.status !== 'published') {
    return res.status(400).json({
      error: 'This job is not accepting applications.',
    })
  }

  const existing = await applications.findOne({
    jobId: parsed.data.jobId,
    seekerId: user.id,
  })

  if (existing) {
    return res.json({ applied: true, alreadyApplied: true })
  }

  const limit = await applicationLimitReached(user)
  if (limit) {
    return res.status(409).json({
      error: `Your free plan includes ${limit.limit} applications. Pay once from Billing to unlock unlimited applications.`,
      usage: limit,
    })
  }

  const result = await applications.updateOne(
    { jobId: parsed.data.jobId, seekerId: user.id },
    {
      $setOnInsert: {
        jobId: parsed.data.jobId,
        jobTitle: job.title,
        companyName: job.companyName,
        recruiterId: job.recruiterId,
        seekerId: user.id,
        seekerName: user.name,
        seekerEmail: user.email,
        resume: {
          fileName: resume.fileName,
          mimeType: RESUME_MIME_TYPES[extension],
          size: resumeBytes.length,
          uploadedAt: new Date(),
        },
        resumeData: resume.data,
        status: 'Applied',
        createdAt: new Date(),
      },
    },
    { upsert: true }
  )

  const isNewApplication = result.upsertedCount > 0

  if (isNewApplication) {
    await jobs.updateOne({ _id: objectId }, { $inc: { applicantsCount: 1 } })

    if (job.recruiterId) {
      await createNotification(job.recruiterId, {
        type: 'application',
        title: 'New applicant',
        message: `${user.name || user.email} applied for ${job.title}.`,
        data: { jobId: parsed.data.jobId },
      })
    }

    await createNotification(user.id, {
      type: 'application',
      title: 'Application submitted',
      message: `Your application for ${job.title} was sent.`,
      data: { jobId: parsed.data.jobId },
    })
  }

  return res.status(isNewApplication ? 201 : 200).json({
    applied: true,
    alreadyApplied: !isNewApplication,
  })
})

app.patch('/applications/:id/status', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (
    !requireRole(
      res,
      user,
      ['recruiter', 'admin'],
      'Only recruiters can manage applications.'
    )
  ) {
    return
  }

  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid application id.' })
  }

  const parsed = applicationStatusSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid application status.' })
  }

  const objectId = new ObjectId(req.params.id)
  const application = await applications.findOne({ _id: objectId })

  if (!application) {
    return res.status(404).json({ error: 'Application not found.' })
  }

  if (user.role !== 'admin') {
    if (!application.recruiterId || application.recruiterId !== user.id) {
      return res.status(403).json({
        error: 'You can only manage applications for your own jobs.',
      })
    }
  }

  await applications.updateOne(
    { _id: objectId },
    { $set: { status: parsed.data.status, updatedAt: new Date() } }
  )

  await createNotification(application.seekerId, {
    type: 'application-status',
    title: `Application ${parsed.data.status.toLowerCase()}`,
    message: `Your application for ${application.jobTitle} is now ${parsed.data.status}.`,
    data: { jobId: application.jobId, status: parsed.data.status },
  })

  return res.json({ id: req.params.id, status: parsed.data.status })
})

app.get('/saved-jobs', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['seeker'], 'Only job seekers can save jobs.')) return

  const result = await savedJobs
    .find({ seekerId: user.id })
    .sort({ createdAt: -1 })
    .toArray()

  res.json(result.map(toClient))
})

app.post('/saved-jobs', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['seeker'], 'Only job seekers can save jobs.')) return

  const parsed = savedJobSchema.safeParse(req.body)
  if (!parsed.success || !ObjectId.isValid(parsed.data.jobId)) {
    return res.status(400).json({ error: 'Invalid job id.' })
  }

  const objectId = new ObjectId(parsed.data.jobId)
  const job = await jobs.findOne({ _id: objectId })

  if (!job || job.status !== 'published') {
    return res.status(404).json({ error: 'Job not found.' })
  }

  const existing = await savedJobs.findOne({
    seekerId: user.id,
    jobId: parsed.data.jobId,
  })

  if (existing) {
    return res.json({ saved: true, alreadySaved: true })
  }

  const limit = await savedJobLimitReached(user)
  if (limit) {
    return res.status(409).json({
      error: `Your plan allows ${limit.limit} saved jobs. Upgrade your plan to save more.`,
      usage: limit,
    })
  }

  await savedJobs.updateOne(
    { seekerId: user.id, jobId: parsed.data.jobId },
    {
      $setOnInsert: {
        seekerId: user.id,
        jobId: parsed.data.jobId,
        jobTitle: job.title,
        companyName: job.companyName,
        location: job.location,
        currency: job.currency,
        minSalary: job.minSalary,
        maxSalary: job.maxSalary,
        frequency: job.frequency,
        createdAt: new Date(),
      },
    },
    { upsert: true }
  )

  return res.status(201).json({ saved: true, alreadySaved: false })
})

app.delete('/saved-jobs/:jobId', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['seeker'], 'Only job seekers can save jobs.')) return

  await savedJobs.deleteOne({ seekerId: user.id, jobId: req.params.jobId })

  return res.json({ saved: false })
})

app.get('/notifications', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  const result = await notifications
    .find({ userId: user.id })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()

  res.json(result.map(toClient))
})

app.get('/billing/me', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!['seeker', 'recruiter'].includes(user.role)) {
    return res.json({ subscription: null, plan: null, usage: null, payments: [] })
  }

  const subscription = await getSubscription(user.id, user.role)
  const plan = getPlan(user.role, subscription.planId) ?? PLAN_CATALOG[user.role].free
  const usage = {}

  if (user.role === 'seeker') {
    usage.applications = await applications.countDocuments({
      seekerId: user.id,
    })
    usage.savedJobs = await savedJobs.countDocuments({ seekerId: user.id })
  } else {
    usage.jobs = await jobs.countDocuments({ recruiterId: user.id })
    usage.publishedJobs = await jobs.countDocuments({
      recruiterId: user.id,
      status: 'published',
    })
    const company = await companies.findOne({ recruiterId: user.id })
    usage.company = company
      ? { id: company._id.toString(), name: company.name, status: company.status }
      : null
  }

  const result = await payments
    .find({ ownerId: user.id })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()

  return res.json({
    subscription: toClient(subscription),
    plan,
    usage,
    payments: result.map(toClient),
  })
})

app.post('/billing/checkout', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (
    !requireRole(
      res,
      user,
      ['seeker', 'recruiter'],
      'Billing is only available to seekers and recruiters.'
    )
  ) {
    return
  }

  const parsed = checkoutSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Choose a valid plan.' })
  }

  const plan = getPlan(user.role, parsed.data.planId)
  if (!plan || plan.hidden) {
    return res.status(400).json({ error: 'This plan is no longer available.' })
  }

  if (!plan.unlimited) {
    return res.status(400).json({
      error: 'The Free plan is the default and does not require checkout.',
    })
  }

  const currentSubscription = await getSubscription(user.id, user.role)
  if (getPlan(user.role, currentSubscription.planId)?.unlimited) {
    return res.status(400).json({
      error: 'Your account already has unlimited access.',
    })
  }

  const billing = await getBillingSettings()
  const amountCents = getUpgradePriceCents(user.role, billing)
  const clientUrl =
    process.env.CLIENT_URL || process.env.BETTER_AUTH_URL || 'http://localhost:3000'

  if (!amountCents) {
    return res.status(503).json({
      error: 'An admin has not set the price for this upgrade yet.',
    })
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(503).json({
      error: 'Stripe checkout is not configured. Set STRIPE_SECRET_KEY on the server.',
    })
  }

  try {
    const session = await stripeRequest('POST', 'checkout/sessions', {
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: billing.currency,
            unit_amount: amountCents,
            product_data: {
              name: `${plan.name} access for ${user.role}s`,
            },
          },
          quantity: 1,
        },
      ],
      customer_email: user.email,
      client_reference_id: user.id,
      success_url: `${clientUrl}/api/billing/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/pricing?checkout=cancelled`,
      metadata: {
        ownerId: user.id,
        ownerRole: user.role,
        planId: 'unlimited',
        upgrade: 'unlimited',
      },
    })

    return res.json({ url: session.url, sessionId: session.id })
  } catch (error) {
    console.error('Failed to start Stripe checkout', error)
    return res.status(502).json({ error: 'Could not start checkout. Please try again.' })
  }
})

app.get('/billing/checkout/verify', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (
    !requireRole(
      res,
      user,
      ['seeker', 'recruiter'],
      'Billing is only available to seekers and recruiters.'
    )
  ) {
    return
  }

  const sessionId =
    typeof req.query.session_id === 'string' ? req.query.session_id.trim() : ''

  if (!sessionId) {
    return res.status(400).json({ error: 'Missing checkout session id.' })
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(503).json({
      error: 'Stripe checkout is not configured. Set STRIPE_SECRET_KEY on the server.',
    })
  }

  try {
    const session = await stripeRequest(
      'GET',
      `checkout/sessions/${encodeURIComponent(sessionId)}`
    )
    const ownerId = session.metadata?.ownerId || session.client_reference_id

    if (ownerId !== user.id || session.metadata?.ownerRole !== user.role) {
      return res.status(403).json({
        error: 'This checkout session does not belong to your account.',
      })
    }

    if (session.payment_status !== 'paid') {
      return res.status(409).json({ error: 'Payment is not complete yet.' })
    }

    const result = await fulfillCheckoutSession(session)
    if (!result) {
      return res.status(400).json({
        error: 'This checkout session is not an unlimited upgrade.',
      })
    }

    return res.json({ status: 'unlimited', planId: result.plan.id })
  } catch (error) {
    console.error('Failed to verify Stripe checkout', error)
    return res.status(502).json({
      error: 'Could not verify the payment yet. It will activate shortly.',
    })
  }
})

app.get('/admin/payments', async (req, res) => {
  const user = userContext(req, res)
  if (!user) return

  if (!requireRole(res, user, ['admin'], 'Only admins can view platform payments.')) {
    return
  }

  const result = await payments.find({}).sort({ createdAt: -1 }).limit(200).toArray()
  res.json(result.map(toClient))
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
  if (!process.env.STRIPE_SECRET_KEY) {
    console.warn('Stripe checkout is disabled: STRIPE_SECRET_KEY is not set.')
  }
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.warn('Stripe webhooks are disabled: STRIPE_WEBHOOK_SECRET is not set.')
  }
})
