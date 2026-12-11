import type { Metadata } from "next"

import { PublicPageHero } from "@/app/components/PublicPageHero"

export const metadata: Metadata = {
  title: "Terms of Service | SmartHire",
  description: "Terms governing your use of SmartHire.",
}

const sections = [
  {
    title: "Using SmartHire",
    body: "You may use SmartHire to search for roles, publish job listings, and manage applications. You agree to provide accurate information and to use the platform lawfully and respectfully.",
  },
  {
    title: "Accounts and roles",
    body: "Accounts are available to job seekers and recruiters. Administrators are provisioned by SmartHire. Your role determines which features and dashboard pages you can access, and role changes must be requested through support.",
  },
  {
    title: "Job listings and applications",
    body: "Recruiters are responsible for the accuracy of the jobs they publish. Companies appear publicly only after approval. Seekers are responsible for the information submitted with an application, including any files or profile details.",
  },
  {
    title: "Plans and payments",
    body: "Free plans are available at no cost. Unlimited upgrades are one-time payments billed through Stripe; they do not renew or create a subscription. Plan limits apply to applications, saved jobs, and active job posts as described on the pricing page.",
  },
  {
    title: "Availability",
    body: "We aim to keep SmartHire reliable, but features may change or be temporarily unavailable for maintenance or reasons outside our control. We may suspend accounts that violate these terms or harm other users.",
  },
  {
    title: "Contact",
    body: "Questions about these terms can be sent through the support channel listed in your account settings or the contact information provided with your organization's agreement.",
  },
]

export default function TermsPage() {
  return (
    <main>
      <PublicPageHero
        eyebrow="Legal"
        title="Terms of Service"
        description="These terms explain how SmartHire works and what you can expect when you use it."
      />

      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-sm leading-7 text-muted-foreground">
          By creating an account or using SmartHire, you agree to the following
          terms. Please read them carefully.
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
          product information and does not replace a signed legal agreement.
        </p>
      </div>
    </main>
  )
}
