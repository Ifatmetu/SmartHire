import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { auth } from "@/lib/auth"
import { db } from "@/lib/mongodb"

type ApplicationResume = {
  seekerId: string
  recruiterId?: string
  resume?: {
    fileName?: string
    mimeType?: string
  }
  resumeData?: string
}

function attachmentFileName(fileName: string) {
  const safe = fileName.replace(/[^\w.\- ]+/g, "_").trim()

  return safe || "resume"
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  if (!ObjectId.isValid(id)) {
    return NextResponse.json(
      { error: "Invalid application id." },
      { status: 400 }
    )
  }

  const session = await auth.api.getSession({ headers: await headers() })
  const user = session?.user

  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in to view this resume." },
      { status: 401 }
    )
  }

  const application = await db
    .collection<ApplicationResume>("applications")
    .findOne({ _id: new ObjectId(id) })

  if (!application) {
    return NextResponse.json(
      { error: "Application not found." },
      { status: 404 }
    )
  }

  const canView =
    user.role === "admin" ||
    (user.role === "recruiter" && application.recruiterId === user.id) ||
    (user.role === "seeker" && application.seekerId === user.id)

  if (!canView) {
    return NextResponse.json(
      { error: "You cannot view this resume." },
      { status: 403 }
    )
  }

  if (!application.resume?.fileName || !application.resumeData) {
    return NextResponse.json(
      { error: "No CV or resume was attached to this application." },
      { status: 404 }
    )
  }

  const resume = Buffer.from(application.resumeData, "base64")

  if (resume.length === 0) {
    return NextResponse.json(
      { error: "No CV or resume was attached to this application." },
      { status: 404 }
    )
  }

  return new NextResponse(new Uint8Array(resume), {
    headers: {
      "Content-Type": application.resume.mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${attachmentFileName(application.resume.fileName)}"`,
      "Content-Length": String(resume.length),
      "Cache-Control": "private, no-store",
    },
  })
}
