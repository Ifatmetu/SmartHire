import type {
  Currency,
  ExperienceLevel,
  JobStatus,
  JobType,
  SalaryFrequency,
} from "@/lib/job-schema"

export type JobFormState = {
  title: string
  companyName: string
  category: string
  jobType: JobType
  experienceLevel: ExperienceLevel
  vacancies: string
  isRemote: boolean
  location: string
  deadline: string
  currency: Currency
  minSalary: string
  maxSalary: string
  frequency: SalaryFrequency
  responsibilities: string
  qualifications: string
  skills: string
  benefits: string
}

export type EditableJob = {
  title: string
  companyName: string
  category: string
  jobType: JobType
  experienceLevel: ExperienceLevel
  vacancies: number
  isRemote: boolean
  location: string
  deadline: string | null
  currency: Currency
  minSalary: number | null
  maxSalary: number | null
  frequency: SalaryFrequency
  responsibilities: string
  qualifications: string
  skills: string[]
  benefits: string
  status: JobStatus
}

export const INITIAL_FORM: JobFormState = {
  title: "",
  companyName: "",
  category: "",
  jobType: "Full-time",
  experienceLevel: "Mid level",
  vacancies: "1",
  isRemote: false,
  location: "",
  deadline: "",
  currency: "EUR",
  minSalary: "",
  maxSalary: "",
  frequency: "per year",
  responsibilities: "",
  qualifications: "",
  skills: "",
  benefits: "",
}

export function toNullableNumber(value: string) {
  if (value.trim() === "") return null
  const parsed = Number(value)
  return Number.isNaN(parsed) ? null : parsed
}

export function jobToFormState(job: EditableJob): JobFormState {
  return {
    title: job.title,
    companyName: job.companyName,
    category: job.category,
    jobType: job.jobType,
    experienceLevel: job.experienceLevel,
    vacancies: String(job.vacancies ?? 1),
    isRemote: Boolean(job.isRemote),
    location: job.location,
    deadline: job.deadline ?? "",
    currency: job.currency,
    minSalary: job.minSalary == null ? "" : String(job.minSalary),
    maxSalary: job.maxSalary == null ? "" : String(job.maxSalary),
    frequency: job.frequency,
    responsibilities: job.responsibilities,
    qualifications: job.qualifications,
    skills: (job.skills ?? []).join(", "),
    benefits: job.benefits ?? "",
  }
}
