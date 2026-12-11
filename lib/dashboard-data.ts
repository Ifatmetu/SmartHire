import { ObjectId } from "mongodb"

import { DEFAULT_BILLING_SETTINGS, type BillingSettings } from "@/lib/plans"
import { db } from "@/lib/mongodb"
import type { UserRole } from "@/lib/user-role"

export type JobStatus = "draft" | "published"

export type DashboardJob = {
  _id: ObjectId | string
  title: string
  companyName: string
  companyId?: string
  category: string
  jobType: string
  experienceLevel?: string
  vacancies?: number
  location: string
  isRemote?: boolean
  status?: JobStatus
  currency?: string | null
  minSalary?: number | null
  maxSalary?: number | null
  frequency?: string | null
  deadline?: string | null
  responsibilities?: string
  qualifications?: string
  skills?: string[]
  benefits?: string
  applicantsCount?: number
  createdAt?: Date | string
  updatedAt?: Date | string
  recruiterId?: string
  recruiterName?: string
}

export type DashboardUser = {
  _id: unknown
  name?: string
  email?: string
  role?: UserRole
  createdAt?: Date | string
}

export type CompanyStatus = "pending" | "approved" | "rejected"

export type Company = {
  _id: ObjectId | string
  recruiterId: string
  recruiterEmail?: string
  name: string
  industry: string
  website?: string | null
  location: string
  employeeCount: string
  logoUrl?: string | null
  description: string
  status: CompanyStatus
  createdAt: Date | string
  updatedAt?: Date | string
}

export type SavedJob = {
  _id: unknown
  seekerId: string
  jobId: string
  jobTitle: string
  companyName: string
  location?: string
  currency?: string | null
  minSalary?: number | null
  maxSalary?: number | null
  frequency?: string | null
  createdAt: Date | string
}

export type SubscriptionRecord = {
  _id: unknown
  ownerId: string
  ownerRole: "seeker" | "recruiter"
  planId: string
  status: string
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  currentPeriodEnd?: Date | string
  createdAt: Date | string
  updatedAt?: Date | string
}

export type PaymentRecord = {
  _id: unknown
  ownerId: string
  ownerRole: "seeker" | "recruiter"
  planId: string
  amountCents: number
  currency: string
  status: string
  provider: string
  transactionId: string
  createdAt: Date | string
}

type BillingSettingsDoc = BillingSettings & {
  key: string
  createdAt?: Date | string
  updatedAt?: Date | string
}

export type AppNotification = {
  _id: unknown
  userId: string
  type: string
  title: string
  message: string
  data?: Record<string, string>
  read: boolean
  createdAt: Date | string
}

export type Application = {
  _id: unknown
  jobId: string
  jobTitle: string
  companyName: string
  recruiterId?: string
  seekerId: string
  seekerName?: string
  seekerEmail?: string
  resume?: {
    fileName?: string
    mimeType?: string
    size?: number
    uploadedAt?: Date | string
  }
  status: string
  createdAt: Date | string
}

const jobs = () => db.collection<DashboardJob>("jobs")
const users = () => db.collection<DashboardUser>("user")
const applications = () => db.collection<Application>("applications")
const companies = () => db.collection<Company>("companies")
const savedJobs = () => db.collection<SavedJob>("savedJobs")
const subscriptions = () => db.collection<SubscriptionRecord>("subscriptions")
const payments = () => db.collection<PaymentRecord>("payments")
const notifications = () => db.collection<AppNotification>("notifications")
const billingSettings = () => db.collection<BillingSettingsDoc>("settings")

export async function getSeekerApplications(seekerId: string) {
  return applications()
    .find({ seekerId }, { projection: { resumeData: 0 } })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()
}

export async function getRecruiterApplications(recruiterId: string) {
  return applications()
    .find({ recruiterId }, { projection: { resumeData: 0 } })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()
}

export function countSeekerApplications(seekerId: string) {
  return applications().countDocuments({ seekerId })
}

export function countRecruiterApplications(recruiterId: string) {
  return applications().countDocuments({ recruiterId })
}

export async function getRecruiterDashboardData(recruiterId: string) {
  const collection = jobs()

  const [total, published, drafts, recent] = await Promise.all([
    collection.countDocuments({ recruiterId }),
    collection.countDocuments({ recruiterId, status: "published" }),
    collection.countDocuments({ recruiterId, status: "draft" }),
    collection.find({ recruiterId }).sort({ createdAt: -1 }).limit(5).toArray(),
  ])

  return { total, published, drafts, recent }
}

export async function getRecruiterCompanyData(recruiterId: string) {
  const rows = await jobs()
    .find(
      { recruiterId },
      { projection: { companyName: 1, location: 1, status: 1 } }
    )
    .toArray()

  const byName = new Map<
    string,
    {
      name: string
      totalJobs: number
      publishedJobs: number
      locations: Set<string>
    }
  >()

  for (const job of rows) {
    const name = job.companyName?.trim()

    if (!name) continue

    const company = byName.get(name) ?? {
      name,
      totalJobs: 0,
      publishedJobs: 0,
      locations: new Set<string>(),
    }

    company.totalJobs += 1

    if (job.status === "published") company.publishedJobs += 1

    if (job.location?.trim()) company.locations.add(job.location.trim())

    byName.set(name, company)
  }

  return {
    totalJobs: rows.length,
    companies: [...byName.values()]
      .map((company) => ({
        name: company.name,
        totalJobs: company.totalJobs,
        publishedJobs: company.publishedJobs,
        locations: [...company.locations],
      }))
      .sort(
        (a, b) => b.totalJobs - a.totalJobs || a.name.localeCompare(b.name)
      ),
  }
}

export async function getSeekerDashboardData() {
  const collection = jobs()

  const [published, recent] = await Promise.all([
    collection.countDocuments({ status: "published" }),
    collection
      .find({ status: "published" })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray(),
  ])

  return { published, recent }
}

export async function getPublishedJobs() {
  return jobs().find({ status: "published" }).sort({ createdAt: -1 }).toArray()
}

export type AdminCompany = {
  name: string
  totalJobs: number
  publishedJobs: number
  recruiters: number
}

export async function getAdminUsers(role?: UserRole) {
  return users()
    .find(role ? { role } : {}, {
      projection: { name: 1, email: 1, role: 1, createdAt: 1 },
    })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()
}

export async function getAdminJobs(status?: JobStatus) {
  return jobs()
    .find(status ? { status } : {})
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()
}

export async function getAdminCompanies(): Promise<AdminCompany[]> {
  const rows = await jobs()
    .find({}, { projection: { companyName: 1, recruiterId: 1, status: 1 } })
    .toArray()

  const byName = new Map<string, AdminCompany>()
  const recruitersByName = new Map<string, Set<string>>()

  for (const job of rows) {
    const name = job.companyName?.trim()

    if (!name) continue

    const company = byName.get(name) ?? {
      name,
      totalJobs: 0,
      publishedJobs: 0,
      recruiters: 0,
    }

    company.totalJobs += 1

    if (job.status === "published") company.publishedJobs += 1

    byName.set(name, company)

    const recruiters = recruitersByName.get(name) ?? new Set<string>()

    if (job.recruiterId) recruiters.add(job.recruiterId)

    recruitersByName.set(name, recruiters)
  }

  return [...byName.values()]
    .map((company) => ({
      ...company,
      recruiters: recruitersByName.get(company.name)?.size ?? 0,
    }))
    .sort((a, b) => b.totalJobs - a.totalJobs || a.name.localeCompare(b.name))
}

export async function getAdminDashboardData() {
  const [
    totalUsers,
    seekers,
    recruiters,
    admins,
    totalJobs,
    publishedJobs,
    draftJobs,
    recentUsers,
    recentJobs,
  ] = await Promise.all([
    users().countDocuments({}),
    users().countDocuments({ role: "seeker" }),
    users().countDocuments({ role: "recruiter" }),
    users().countDocuments({ role: "admin" }),
    jobs().countDocuments({}),
    jobs().countDocuments({ status: "published" }),
    jobs().countDocuments({ status: "draft" }),
    users()
      .find({}, { projection: { name: 1, email: 1, role: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray(),
    jobs().find({}).sort({ createdAt: -1 }).limit(5).toArray(),
  ])

  return {
    users: { total: totalUsers, seekers, recruiters, admins },
    jobs: { total: totalJobs, published: publishedJobs, drafts: draftJobs },
    recentUsers,
    recentJobs,
  }
}

export function getApprovedCompanies() {
  return companies()
    .find({ status: "approved" })
    .sort({ createdAt: -1 })
    .toArray()
}

export function getCompanyRegistrations(status?: CompanyStatus) {
  return companies()
    .find(status ? { status } : {})
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray()
}

export function getRecruiterCompany(recruiterId: string) {
  return companies().findOne({ recruiterId })
}

export function getSeekerSavedJobs(seekerId: string) {
  return savedJobs()
    .find({ seekerId })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray()
}

export function countSeekerSavedJobs(seekerId: string) {
  return savedJobs().countDocuments({ seekerId })
}

export function getSubscription(
  ownerId: string,
  ownerRole: SubscriptionRecord["ownerRole"]
) {
  return subscriptions().findOne({ ownerId, ownerRole })
}

export async function getBillingSettings(): Promise<BillingSettings> {
  const doc = await billingSettings().findOne({ key: "billing" })

  if (!doc) return DEFAULT_BILLING_SETTINGS

  return {
    seekerPriceCents:
      doc.seekerPriceCents ?? DEFAULT_BILLING_SETTINGS.seekerPriceCents,
    recruiterPriceCents:
      doc.recruiterPriceCents ?? DEFAULT_BILLING_SETTINGS.recruiterPriceCents,
    currency: doc.currency ?? DEFAULT_BILLING_SETTINGS.currency,
  }
}

export function getOwnerPayments(ownerId: string) {
  return payments()
    .find({ ownerId })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()
}

export function getAllPayments() {
  return payments().find({}).sort({ createdAt: -1 }).limit(200).toArray()
}

export function getNotifications(userId: string) {
  return notifications()
    .find({ userId })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()
}

export function getPublishedJobById(id: string) {
  if (!ObjectId.isValid(id)) return Promise.resolve(null)

  return jobs().findOne({
    _id: new ObjectId(id) as DashboardJob["_id"],
    status: "published",
  })
}

export function getApprovedCompanyById(id: string) {
  if (!ObjectId.isValid(id)) return Promise.resolve(null)

  return companies().findOne({
    _id: new ObjectId(id) as Company["_id"],
    status: "approved",
  })
}

export function getPublishedJobsByCompany(
  companyId: string,
  companyName: string
) {
  return jobs()
    .find({
      status: "published",
      $or: [{ companyId }, { companyId: { $exists: false }, companyName }],
    })
    .sort({ createdAt: -1 })
    .toArray()
}

export async function getCompanyOpenJobCounts() {
  const rows = await jobs()
    .find(
      { status: "published" },
      { projection: { companyId: 1, companyName: 1 } }
    )
    .toArray()

  const byId = new Map<string, number>()
  const legacyByName = new Map<string, number>()

  for (const job of rows) {
    if (job.companyId) {
      byId.set(job.companyId, (byId.get(job.companyId) ?? 0) + 1)
      continue
    }

    const name = job.companyName?.trim()

    if (name) {
      legacyByName.set(name, (legacyByName.get(name) ?? 0) + 1)
    }
  }

  return { byId, legacyByName }
}

function toIsoString(value: Date | string | null | undefined) {
  if (!value) return undefined

  const date = value instanceof Date ? value : new Date(value)

  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

export type SerializableDashboardJob = Omit<
  DashboardJob,
  "_id" | "createdAt" | "updatedAt"
> & {
  _id: string
  createdAt?: string
  updatedAt?: string
}

export function toSerializableJob(job: DashboardJob): SerializableDashboardJob {
  return {
    ...job,
    _id: String(job._id),
    createdAt: toIsoString(job.createdAt),
    updatedAt: toIsoString(job.updatedAt),
  }
}

export type PublicCompany = Omit<Company, "_id" | "createdAt" | "updatedAt"> & {
  _id: string
  createdAt: string
  updatedAt?: string
}

export function toPublicCompany(company: Company): PublicCompany {
  return {
    ...company,
    _id: String(company._id),
    createdAt: toIsoString(company.createdAt) ?? new Date(0).toISOString(),
    updatedAt: toIsoString(company.updatedAt),
  }
}
