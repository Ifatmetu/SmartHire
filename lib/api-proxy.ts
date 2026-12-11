import { headers } from "next/headers"
import { NextResponse } from "next/server"

import {
  BackendUnavailableError,
  callBackend,
  callPublicBackend,
} from "@/lib/api-backend"
import { auth } from "@/lib/auth"
import { isUserRole, type UserRole } from "@/lib/user-role"

export type ProxyUser = {
  id: string
  name: string
  email: string
  role: UserRole
}

export type ProxyRequestOptions = {
  user: ProxyUser
  path: string
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
  query?: Record<string, string>
  errorMessage?: string
}

export function apiError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export async function getApiUser() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user || !isUserRole(session.user.role)) return null

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
  } satisfies ProxyUser
}

export async function proxyRequest({
  user,
  path,
  method = "GET",
  body,
  query,
  errorMessage = "Could not complete the request.",
}: ProxyRequestOptions) {
  const search = query ? `?${new URLSearchParams(query).toString()}` : ""

  try {
    const { response, data } = await callBackend(
      `${path}${search}`,
      {
        method,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      },
      user
    )

    return NextResponse.json(data ?? null, { status: response.status })
  } catch (error) {
    if (error instanceof BackendUnavailableError) {
      return apiError(error.message, 503)
    }

    console.error(error)
    return apiError(errorMessage, 500)
  }
}

export async function proxyPublicRequest({
  path,
  method = "GET",
  query,
  errorMessage = "Could not complete the request.",
}: Omit<ProxyRequestOptions, "user">) {
  const search = query ? `?${new URLSearchParams(query).toString()}` : ""

  try {
    const { response, data } = await callPublicBackend(`${path}${search}`, {
      method,
    })
    return NextResponse.json(data ?? null, { status: response.status })
  } catch (error) {
    if (error instanceof BackendUnavailableError) {
      return apiError(error.message, 503)
    }

    console.error(error)
    return apiError(errorMessage, 500)
  }
}

export async function requireApiUser(message = "You must be signed in.") {
  const user = await getApiUser()
  return user ?? { error: apiError(message, 401) }
}

export async function readJsonBody(request: Request) {
  try {
    return { value: (await request.json()) as unknown }
  } catch {
    return { error: apiError("The request body must be valid JSON.", 400) }
  }
}
