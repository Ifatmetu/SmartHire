import { z } from "zod"

const text = (max = 200) => z.string().trim().max(max).default("")
const longText = () => z.string().trim().max(5000).default("")

export const skillSchema = z.object({
  name: text(80),
  level: text(60),
})

export const experienceSchema = z.object({
  jobTitle: text(120),
  companyName: text(120),
  employmentType: text(60),
  startDate: text(20),
  endDate: text(20),
  currentlyWorking: z.boolean().default(false),
  description: longText(),
})

export const educationSchema = z.object({
  degree: text(120),
  institution: text(120),
  fieldOfStudy: text(120),
  startDate: text(20),
  endDate: text(20),
  description: longText(),
})

export const certificationSchema = z.object({
  name: text(120),
  issuer: text(120),
  issueDate: text(20),
  expiryDate: text(20),
  credential: text(200),
})

export const projectSchema = z.object({
  name: text(120),
  description: longText(),
  technologies: text(300),
  projectUrl: text(300),
  githubUrl: text(300),
})

export const languageSchema = z.object({
  language: text(80),
  proficiency: text(60),
})

export const achievementSchema = z.object({
  title: text(120),
  description: longText(),
})

export const volunteerSchema = z.object({
  role: text(120),
  organization: text(120),
  startDate: text(20),
  endDate: text(20),
  description: longText(),
})

export const referenceSchema = z.object({
  name: text(120),
  relationship: text(80),
  contact: text(200),
})

export const resumeSchema = z.object({
  fullName: text(120),
  headline: text(160),
  email: text(160),
  phone: text(60),
  location: text(200),
  summary: longText(),
  objective: longText(),
  skills: z.array(skillSchema).max(50).default([]),
  experience: z.array(experienceSchema).max(50).default([]),
  education: z.array(educationSchema).max(50).default([]),
  certifications: z.array(certificationSchema).max(50).default([]),
  projects: z.array(projectSchema).max(50).default([]),
  languages: z.array(languageSchema).max(50).default([]),
  achievements: z.array(achievementSchema).max(50).default([]),
  volunteer: z.array(volunteerSchema).max(50).default([]),
  references: z.array(referenceSchema).max(20).default([]),
})

export type ResumeData = z.infer<typeof resumeSchema>
export type ResumeEntryKey = Exclude<keyof ResumeData, string> &
  keyof ResumeData

export const EMPTY_RESUME: ResumeData = {
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  objective: "",
  skills: [],
  experience: [],
  education: [],
  certifications: [],
  projects: [],
  languages: [],
  achievements: [],
  volunteer: [],
  references: [],
}

export const RESUME_STATUS_FLOW = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Offered",
  "Rejected",
] as const
