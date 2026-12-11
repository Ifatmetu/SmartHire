type BackendSessionUser = {
  id: string
  name: string
  email: string
  role?: string
}

const API_BASE_URL =
  process.env.SMART_HIRE_API_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:5000"

export class BackendUnavailableError extends Error {
  constructor() {
    super(
      "The job service is unavailable. Start both apps with `npm run dev` from the workspace root."
    )
    this.name = "BackendUnavailableError"
  }
}

async function fetchBackend(path: string, init: RequestInit, headers: Headers) {
  headers.set("Content-Type", "application/json")

  try {
    const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}${path}`, {
      ...init,
      headers,
    })
    const data = await response.json().catch(() => null)
    return { response, data }
  } catch (error) {
    if (error instanceof TypeError) throw new BackendUnavailableError()
    throw error
  }
}

export async function callBackend(
  path: string,
  init: RequestInit,
  user: BackendSessionUser
) {
  const headers = new Headers(init.headers)
  headers.set("x-user-id", user.id)
  headers.set("x-user-role", user.role ?? "")
  headers.set("x-user-name", user.name)
  headers.set("x-user-email", user.email)

  const secret = process.env.SMART_HIRE_API_SECRET
  if (secret) headers.set("x-smart-hire-api-key", secret)

  return fetchBackend(path, init, headers)
}

export async function callPublicBackend(path: string, init: RequestInit = {}) {
  return fetchBackend(path, init, new Headers(init.headers))
}
