import { z } from "zod"

export const EMPLOYEE_COUNTS = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1000+",
] as const

export const COMPANY_STATUSES = ["pending", "approved", "rejected"] as const

export const companySchema = z.object({
  name: z.string().trim().min(2, "Company name is required.").max(120),
  industry: z.string().trim().min(2, "Industry is required.").max(80),
  website: z.string().trim().url("Enter a valid URL.").nullable().optional(),
  location: z.string().trim().min(2, "Location is required.").max(120),
  employeeCount: z.enum(EMPLOYEE_COUNTS, "Select an employee count."),
  logoUrl: z.string().trim().url("Enter a valid URL.").nullable().optional(),
  description: z
    .string()
    .trim()
    .min(10, "Describe your company in at least 10 characters.")
    .max(2000, "Description must be 2000 characters or fewer."),
})

export const companyStatusSchema = z.object({
  status: z.enum(COMPANY_STATUSES),
})

export type CompanyInput = z.infer<typeof companySchema>
