import type { Metadata } from "next"

import { PublicPageHero } from "@/app/components/PublicPageHero"

export const metadata: Metadata = {
  title: "Privacy Policy | SmartHire",
  description: "How SmartHire handles your information.",
}

const sections = [
  {
    title: "Information we store",
    body: "SmartHire stores account details such as your name, email address, and role. Seekers may have applications and saved jobs. Recruiters may have job listings and company profiles. Administrators may have moderation records.",
  },
  {
    title: "How information is used",
    body: "We use your information to provide the platform: show relevant jobs, manage applications, publish approved companies, enforce plan limits, and send in-app notifications about status changes.",
  },
  {
    title: "Applications and profiles",
    body: "When you apply to a job, the employer associated with that job can see the application details you submit. Public company profiles only show the business information provided by the recruiter and approved by an administrator.",
  },
  {
    title: "Payments",
    body: "Payment details for paid plans are handled by Stripe. SmartHire records plan status, payment amounts, currency, and transaction identifiers, but does not store full card numbers.",
  },
  {
    title: "Your choices",
    body: "You can update account details where supported, remove saved jobs, and request account deletion through support. Some records may be retained where required for billing, safety, or legal reasons.",
  },
  {
    title: "Contact",
    body: "For privacy questions or requests, use the support channel listed in your account settings or the contact information provided with your organization's agreement.",
  },
]

export default function PrivacyPage() {
  return (
    <main>
      <PublicPageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="A clear overview of what SmartHire stores and why."
      />

      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-sm leading-7 text-muted-foreground">
          We collect only what is needed to run the hiring workflow and protect
          the people using it.
        </p>
        <div className="mt-10 space-y-8">
          {sections.map((section, index) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold">
                {index + 1}. {section.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {section.body}
              </p>
            </section>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
          Last updated: {new Date().getFullYear()}. This summary is provided for
          product information and does not replace a signed privacy agreement.
        </p>
      </div>
    </main>
  )
}
