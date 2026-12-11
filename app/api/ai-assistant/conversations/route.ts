import { headers } from "next/headers"
import { NextResponse } from "next/server"

import {
  ensureAiAssistantConversationIndex,
  getAiAssistantConversations,
} from "@/lib/ai-assistant-data"
import { auth } from "@/lib/auth"
import { isUserRole } from "@/lib/user-role"

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user || !isUserRole(session.user.role)) {
    return NextResponse.json(
      { error: "Sign in to view saved conversations." },
      { status: 401 }
    )
  }

  try {
    await ensureAiAssistantConversationIndex()
    const conversations = await getAiAssistantConversations()
      .find(
        { ownerId: session.user.id },
        { projection: { title: 1, updatedAt: 1 } }
      )
      .sort({ updatedAt: -1 })
      .limit(30)
      .toArray()

    return NextResponse.json(
      {
        conversations: conversations.map((conversation) => ({
          id: conversation._id.toString(),
          title: conversation.title,
          updatedAt: conversation.updatedAt,
        })),
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("Could not load AI Assistant conversations", error)
    return NextResponse.json(
      { error: "Saved conversations are temporarily unavailable." },
      { status: 503 }
    )
  }
}
