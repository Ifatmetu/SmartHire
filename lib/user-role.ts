export const USER_ROLES = ["seeker", "recruiter", "admin"] as const

export type UserRole = (typeof USER_ROLES)[number]

// Clients may pick these at sign-up; admin is provisioned server-side only.
export const SELF_SELECTABLE_ROLES = ["seeker", "recruiter"] as const

export type SelfSelectableRole = (typeof SELF_SELECTABLE_ROLES)[number]

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  )
}

export function isSelfSelectableRole(
  value: unknown
): value is SelfSelectableRole {
  return (
    typeof value === "string" &&
    (SELF_SELECTABLE_ROLES as readonly string[]).includes(value)
  )
}
