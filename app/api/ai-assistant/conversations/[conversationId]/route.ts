import { ObjectId } from "mongodb"
import { headers } from "next/headers"
import { NextResponse } from "next/server"

import {
  ensureAiAssistantConversationIndex,
  getAiAssistantConversations,
} from "@/lib/ai-assistant-data"
import { auth } from "@/lib/auth"
import { isUserRole } from "@/lib/user-role"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user || !isUserRole(session.user.role)) {
    return NextResponse.json(
      { error: "Sign in to view saved conversations." },
      { status: 401 }
    )
  }

  const { conversationId } = await params
  if (!/^[\da-f]{24}$/i.test(conversationId)) {
    return NextResponse.json(
      { error: "Conversation not found." },
      { status: 404 }
    )
  }

  try {
    await ensureAiAssistantConversationIndex()
    const conversation = await getAiAssistantConversations().findOne({
      _id: new ObjectId(conversationId),
      ownerId: session.user.id,
    })

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found." },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        id: conversation._id.toString(),
        title: conversation.title,
        messages: conversation.messages.map((message) => ({
          role: message.role,
          content: message.content,
          createdAt: message.createdAt,
        })),
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("Could not load AI Assistant conversation", error)
    return NextResponse.json(
      { error: "Saved conversation is temporarily unavailable." },
      { status: 503 }
    )
  }
}
