import { createHash } from "node:crypto"
import { setServers as setDnsServers } from "node:dns/promises"
import { MongoClient, ObjectId } from "mongodb"

import { jobSchema } from "../lib/job-schema.ts"

const DATABASE_NAME = "SmartHiredb"
const SEED_BATCH = "demo-jobs-v1"
const APPLY = process.argv.includes("--apply")
const ALLOW_REMOTE_DEV = process.argv.includes("--allow-remote-dev")
const mongoUri = process.env.BETTER_AUTH_MONGODB_URI
const recruiterEmail = process.env.DEMO_RECRUITER_EMAIL?.trim().toLowerCase()

if (process.env.NODE_ENV === "production") {
  throw new Error("Demo jobs cannot be seeded when NODE_ENV is production.")
}

if (!mongoUri) {
  throw new Error("BETTER_AUTH_MONGODB_URI is not configured.")
}

if (!recruiterEmail) {
  throw new Error("Set DEMO_RECRUITER_EMAIL to the recruiter account email.")
}

const mongoUrl = new URL(mongoUri)
const localHosts = new Set(["localhost", "127.0.0.1", "::1"])
const isLocalDatabase = localHosts.has(mongoUrl.hostname)
const looksLikeDevDatabase = /dev|test/i.test(
  `${mongoUrl.hostname} ${DATABASE_NAME}`
)

if (!isLocalDatabase && !looksLikeDevDatabase && !ALLOW_REMOTE_DEV) {
  throw new Error(
    "Remote databases require --allow-remote-dev after verifying the target is dev/test."
  )
}

const dnsServers = process.env.MONGODB_DNS_SERVERS?.split(",")
  .map((server) => server.trim())
  .filter(Boolean)

if (dnsServers?.length) {
  setDnsServers(dnsServers)
}

const companies = [
  "Demo Northstar Labs",
  "Demo Riverstone Tech",
  "Demo Cedar Digital",
  "Demo Harbor Systems",
  "Demo Brightpath Studio",
]

const locations = ["Dhaka", "Chattogram", "Remote", "Sylhet", "Dhaka"]

const roles = [
  {
    title: "Junior Web Developer",
    category: "Engineering & Tech",
    jobType: "Full-time",
    experienceLevel: "Entry level",
    minSalary: 30000,
    maxSalary: 50000,
    skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
    responsibilities:
      "Build accessible web pages, fix UI issues, and collaborate with designers and senior developers on product features.",
    qualifications:
      "Comfort with HTML, CSS, JavaScript, Git, and learning a modern frontend framework.",
  },
  {
    title: "Backend Developer",
    category: "Engineering & Tech",
    jobType: "Full-time",
    experienceLevel: "Junior",
    minSalary: 45000,
    maxSalary: 75000,
    skills: ["Node.js", "REST APIs", "MongoDB", "Testing", "Git"],
    responsibilities:
      "Implement and maintain API endpoints, improve data access patterns, and help monitor service reliability.",
    qualifications:
      "Experience with a server-side language, HTTP APIs, databases, and collaborative code review.",
  },
  {
    title: "UI/UX Designer",
    category: "Design",
    jobType: "Full-time",
    experienceLevel: "Junior",
    minSalary: 35000,
    maxSalary: 60000,
    skills: ["Figma", "Prototyping", "Design Systems", "Research"],
    responsibilities:
      "Create user flows, wireframes, and polished prototypes while incorporating research and product feedback.",
    qualifications:
      "A portfolio showing thoughtful interaction design, visual hierarchy, and clear design decisions.",
  },
  {
    title: "Digital Marketing Specialist",
    category: "Marketing",
    jobType: "Full-time",
    experienceLevel: "Mid level",
    minSalary: 40000,
    maxSalary: 70000,
    skills: ["SEO", "Analytics", "Content", "Campaigns"],
    responsibilities:
      "Plan digital campaigns, improve organic reach, and report performance using clear measurable indicators.",
    qualifications:
      "Hands-on experience with digital campaigns, content planning, analytics, and marketing fundamentals.",
  },
  {
    title: "Sales Development Representative",
    category: "Sales",
    jobType: "Full-time",
    experienceLevel: "Entry level",
    minSalary: 30000,
    maxSalary: 55000,
    skills: ["Communication", "Lead Research", "CRM", "Presentation"],
    responsibilities:
      "Research prospective customers, qualify inbound interest, and coordinate useful product conversations.",
    qualifications:
      "Strong written and verbal communication, organization, curiosity, and willingness to learn a CRM.",
  },
  {
    title: "Finance Associate",
    category: "Finance",
    jobType: "Full-time",
    experienceLevel: "Entry level",
    minSalary: 35000,
    maxSalary: 60000,
    skills: ["Excel", "Bookkeeping", "Reporting", "Attention to Detail"],
    responsibilities:
      "Support monthly reporting, reconcile routine transactions, and organize accurate finance documentation.",
    qualifications:
      "A relevant finance or accounting foundation and confidence working with spreadsheets and numeric records.",
  },
  {
    title: "HR Coordinator",
    category: "Human Resources",
    jobType: "Full-time",
    experienceLevel: "Entry level",
    minSalary: 32000,
    maxSalary: 55000,
    skills: ["Recruiting", "Scheduling", "Communication", "Documentation"],
    responsibilities:
      "Coordinate interviews, support onboarding, and keep people operations records organized and up to date.",
    qualifications:
      "Excellent organization, discretion, communication, and interest in recruitment or people operations.",
  },
  {
    title: "Customer Support Specialist",
    category: "Customer Support",
    jobType: "Part-time",
    experienceLevel: "Entry level",
    minSalary: 22000,
    maxSalary: 38000,
    skills: ["Customer Service", "Troubleshooting", "Writing", "Empathy"],
    responsibilities:
      "Respond to customer questions, document recurring issues, and guide users through practical solutions.",
    qualifications:
      "Patient communication, clear writing, problem-solving, and a customer-first approach.",
  },
  {
    title: "Operations Associate",
    category: "Operations",
    jobType: "Full-time",
    experienceLevel: "Junior",
    minSalary: 30000,
    maxSalary: 52000,
    skills: ["Process Improvement", "Coordination", "Reporting", "Planning"],
    responsibilities:
      "Coordinate daily workflows, track operational issues, and help teams improve repeatable processes.",
    qualifications:
      "Strong follow-through, practical problem-solving, spreadsheet skills, and clear team communication.",
  },
  {
    title: "Product Management Intern",
    category: "Other",
    jobType: "Internship",
    experienceLevel: "Entry level",
    minSalary: 18000,
    maxSalary: 28000,
    skills: ["Product Research", "Writing", "Prioritization", "Analytics"],
    responsibilities:
      "Help document product requirements, review user feedback, and coordinate small improvements with the team.",
    qualifications:
      "Curiosity about digital products, structured thinking, clear writing, and comfort learning from feedback.",
  },
]

function stableObjectId(roleIndex, companyIndex) {
  const hash = createHash("sha256")
    .update(`${SEED_BATCH}:${roleIndex}:${companyIndex}`)
    .digest("hex")
  return new ObjectId(hash.slice(0, 24))
}

function futureDeadline(daysFromNow) {
  const deadline = new Date()
  deadline.setUTCDate(deadline.getUTCDate() + daysFromNow)
  return deadline.toISOString().slice(0, 10)
}

function createDemoJobs(recruiter) {
  const now = Date.now()

  return roles.flatMap((role, roleIndex) =>
    companies.map((companyName, companyIndex) => {
      const location = locations[companyIndex]
      const payload = jobSchema.parse({
        title: role.title,
        companyName,
        category: role.category,
        jobType: role.jobType,
        experienceLevel: role.experienceLevel,
        vacancies: 1 + (companyIndex % 3),
        isRemote: location === "Remote",
        location,
        deadline: futureDeadline(35 + companyIndex),
        currency: "Taka",
        minSalary: role.minSalary + companyIndex * 3000,
        maxSalary: role.maxSalary + companyIndex * 3000,
        frequency: "per month",
        responsibilities: `${role.responsibilities} Work with ${companyName} teammates to plan and deliver role-specific outcomes.`,
        qualifications: `${role.qualifications} Clear communication and a collaborative approach are valued.`,
        skills: role.skills,
        benefits:
          "Mentorship, learning support, flexible scheduling, and a collaborative team.",
        status: "published",
      })

      const createdAt = new Date(
        now - (roleIndex * companies.length + companyIndex) * 60_000
      )

      return {
        _id: stableObjectId(roleIndex, companyIndex),
        ...payload,
        companyId: null,
        recruiterId: recruiter._id.toString(),
        recruiterName: recruiter.name || "Demo Recruiter",
        applicantsCount: 0,
        demoSeedBatch: SEED_BATCH,
        createdAt,
        updatedAt: createdAt,
      }
    })
  )
}

const client = new MongoClient(mongoUri)

try {
  await client.connect()
  const database = client.db(DATABASE_NAME)
  const recruiter = await database
    .collection("user")
    .findOne(
      { email: recruiterEmail, role: "recruiter" },
      { projection: { name: 1 } }
    )

  if (!recruiter) {
    throw new Error(
      "No recruiter account matched DEMO_RECRUITER_EMAIL. No jobs were written."
    )
  }

  const demoJobs = createDemoJobs(recruiter)
  const existingCount = await database
    .collection("jobs")
    .countDocuments({
      demoSeedBatch: SEED_BATCH,
      recruiterId: recruiter._id.toString(),
    })

  console.log(
    `${APPLY ? "Apply mode" : "Dry run"}: ${demoJobs.length} validated demo jobs; ${existingCount} from this batch already exist.`
  )
  console.log(`Database: ${DATABASE_NAME}; status: published.`)

  if (!APPLY) {
    console.log("No data written. Add --apply to insert the demo jobs.")
  } else {
    const operations = demoJobs.map(({ _id, ...job }) => ({
      updateOne: {
        filter: { _id },
        update: { $setOnInsert: job },
        upsert: true,
      },
    }))
    const result = await database.collection("jobs").bulkWrite(operations)

    console.log(
      `Seed complete: ${result.upsertedCount} inserted; ${result.matchedCount} already present.`
    )
  }
} finally {
  await client.close()
}
